class TurksScheduleTemplateController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async saveTemplate({ dateStart, dateEnd, paxRequirements, employeeRequests, branchShiftsSnapshot, createdBy }) {
        const query = `
            INSERT INTO turks_schedule_templates 
            (date_start, date_end, pax_requirements, employee_requests, branch_shifts_snapshot, status, created_by)
            VALUES ($1, $2, $3, $4, $5, 'saved', $6)
            ON CONFLICT (date_start, date_end) 
            DO UPDATE SET
                pax_requirements = EXCLUDED.pax_requirements,
                employee_requests = EXCLUDED.employee_requests,
                branch_shifts_snapshot = EXCLUDED.branch_shifts_snapshot,
                status = 'saved',
                updated_at = NOW()
            RETURNING *
        `;
        const result = await this.db.query(query, [
            dateStart,
            dateEnd,
            JSON.stringify(paxRequirements),
            JSON.stringify(employeeRequests),
            JSON.stringify(branchShiftsSnapshot),
            createdBy || null
        ]);
        return result.rows[0];
    }

    async getTemplateByDateRange(dateStart, dateEnd) {
        const query = `
            SELECT * FROM turks_schedule_templates
            WHERE date_start = $1 AND date_end = $2
            ORDER BY updated_at DESC
            LIMIT 1
        `;
        const result = await this.db.query(query, [dateStart, dateEnd]);
        return result.rows[0] || null;
    }

    async listTemplates() {
        const query = `
            SELECT id, date_start, date_end, status, created_by, created_at, updated_at
            FROM turks_schedule_templates
            ORDER BY updated_at DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async deleteTemplate(id) {
        const query = 'DELETE FROM turks_schedule_templates WHERE id = $1 RETURNING *';
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }

    // Auto-generate schedule assignments
    async generateSchedule(templateId) {
        console.log('generateSchedule called with templateId:', templateId);
        const template = await this.getTemplateById(templateId);
        if (!template) throw new Error('Template not found');
        
        console.log('Template loaded:', JSON.stringify(template, null, 2).substring(0, 500));

        const { date_start, date_end, pax_requirements, employee_requests, branch_shifts_snapshot } = template;
        
        // Ensure data is valid (defensive)
        const paxRequirementsArray = Array.isArray(pax_requirements) ? pax_requirements : [];
        const employeeRequestsArray = Array.isArray(employee_requests) ? employee_requests : [];
        const branchShiftsSnapshotObj = branch_shifts_snapshot && typeof branch_shifts_snapshot === 'object' ? branch_shifts_snapshot : {};
        
        console.log('paxRequirementsArray:', paxRequirementsArray);
        console.log('employeeRequestsArray:', employeeRequestsArray);
        console.log('branchShiftsSnapshotObj:', branchShiftsSnapshotObj);
        
        // Fetch active employees
        const empRes = await this.db.query(`
            SELECT id, employee_code, employee_name, employee_department
            FROM turks_employees
            WHERE status = 'Active'
            ORDER BY employee_name
        `);
        const employees = empRes.rows;

        // Build data structures
        const dates = this.generateDateArray(date_start, date_end);
        const paxMap = this.buildPaxMap(paxRequirementsArray);
        const offMap = this.buildOffMap(employeeRequestsArray);
        const shiftsByBranch = branchShiftsSnapshotObj;
        
        // Sort shifts by time_start (opening first)
        Object.keys(shiftsByBranch).forEach(branchCode => {
            shiftsByBranch[branchCode].sort((a, b) => 
                (a.time_start || '').localeCompare(b.time_start || '')
            );
        });

        // Fetch branches in created_at order
        const branchRes = await this.db.query(`
            SELECT branch_code, branch_name, created_at
            FROM turks_branches
            WHERE status = 'Active'
            ORDER BY created_at ASC
        `);
        const branches = branchRes.rows;

        // Track state per schedule period
        const employeeDutyCount = {};
        const employeeDateAssignments = {}; // {empId: Set(dates)}
        const assignments = {}; // {date|branch|shift: [employees]}

        let unfillableCount = 0;

        const shiftRoundRobin = {};

        for (const date of dates) {
            const dateStr = this.formatDate(date);
            
            for (const branch of branches) {
                const shifts = shiftsByBranch[branch.branch_code] || [];
                const required = paxMap[branch.branch_code]?.[dateStr] || 0;
                let assigned = 0;

                const isClosing = (s) => /closing/i.test(s.shift_name || '');
                const closingShift = shifts.find(isClosing);
                const otherShifts = shifts.filter(s => !isClosing(s));

                const assignRoundRobin = (shift, need) => {
                    if (need <= 0) return 0;
                    const cellKey = `${dateStr}|${branch.branch_code}|${shift.shift_name}`;
                    if (!assignments[cellKey]) assignments[cellKey] = [];

                    const rrKey = `${branch.branch_code}|${shift.shift_name}`;
                    if (!shiftRoundRobin[rrKey]) {
                        shiftRoundRobin[rrKey] = {
                            ordered: employees
                                .filter(e => e.employee_department === branch.branch_code)
                                .sort((a, b) => Number(a.id) - Number(b.id)),
                            pointer: 0
                        };
                    }
                    const state = shiftRoundRobin[rrKey];
                    const ordered = state.ordered;
                    if (ordered.length === 0) return 0;

                    let index = state.pointer;
                    let placed = 0;
                    let guard = 0;
                    const maxGuard = ordered.length * 2 + 10;

                    while (placed < need && guard < maxGuard) {
                        const emp = ordered[index % ordered.length];
                        const eligible = !offMap[emp.id]?.has(dateStr) &&
                            !employeeDateAssignments[emp.id]?.has(dateStr);
                        if (eligible) {
                            assignments[cellKey].push({
                                employee_id: emp.id,
                                employee_code: emp.employee_code,
                                employee_name: emp.employee_name,
                                department: emp.employee_department
                            });
                            employeeDutyCount[emp.id] = (employeeDutyCount[emp.id] || 0) + 1;
                            if (!employeeDateAssignments[emp.id]) employeeDateAssignments[emp.id] = new Set();
                            employeeDateAssignments[emp.id].add(dateStr);
                            placed++;
                            assigned++;
                            index++;
                        } else {
                            index++;
                        }
                        guard++;
                    }

                    state.pointer = index % ordered.length;
                    return placed;
                };

                // Phase 1: one employee per shift (non-closing, or all shifts if no closing)
                const primaryShifts = closingShift ? otherShifts : shifts;
                for (const shift of primaryShifts) {
                    if (assigned >= required) break;
                    assignRoundRobin(shift, Math.min(required - assigned, 1));
                }

                // Phase 2: Closing Shift priority — put remaining employees in closing shift
                if (closingShift && assigned < required) {
                    assignRoundRobin(closingShift, required - assigned);
                }

                if (!closingShift && assigned < required) {
                    let guard = 0;
                    while (assigned < required && guard < shifts.length * 20) {
                        let progress = false;
                        for (const shift of shifts) {
                            if (assigned >= required) break;
                            const before = assigned;
                            assignRoundRobin(shift, 1);
                            if (assigned > before) progress = true;
                            if (assigned >= required) break;
                        }
                        if (!progress) break;
                        guard++;
                    }
                }

                if (assigned < required) {
                    unfillableCount += required - assigned;
                }
            }
        }

        // Save assignments to turks_final_schedule
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            // Clear existing for this date range
            await client.query(`
                DELETE FROM turks_final_schedule 
                WHERE schedule_date BETWEEN $1 AND $2
            `, [date_start, date_end]);

            // Insert new assignments
            for (const [key, emps] of Object.entries(assignments)) {
                const [date, branchCode, shiftName] = key.split('|');
                for (const emp of emps) {
                    await client.query(`
                        INSERT INTO turks_final_schedule 
                        (schedule_date, branch_code, shift_name, employee_id, employee_code, employee_name, department, created_by)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                        ON CONFLICT (schedule_date, branch_code, shift_name, employee_id) 
                        DO UPDATE SET
                            employee_code = EXCLUDED.employee_code,
                            employee_name = EXCLUDED.employee_name,
                            department = EXCLUDED.department,
                            updated_at = NOW()
                    `, [date, branchCode, shiftName, emp.employee_id, emp.employee_code, emp.employee_name, emp.department, template.created_by]);
                }
            }

            await client.query('COMMIT');
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }

        return {
            assignments,
            employeeDutyCount,
            unfillableCount,
            totalAssigned: Object.values(assignments).flat().length
        };
    }

    async getTemplateById(id) {
        const query = 'SELECT * FROM turks_schedule_templates WHERE id = $1';
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }

    // Helper methods
    generateDateArray(start, end) {
        const dates = [];
        const current = new Date(start);
        const endDate = new Date(end);
        while (current <= endDate) {
            dates.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }
        return dates;
    }

    formatDate(d) {
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${d.getFullYear()}-${month}-${day}`;
    }

    buildPaxMap(paxRequirements) {
        const map = {};
        for (const item of paxRequirements) {
            if (!map[item.branch_code]) map[item.branch_code] = {};
            map[item.branch_code][item.date] = item.pax;
        }
        return map;
    }

    buildOffMap(employeeRequests) {
        const map = {};
        for (const req of employeeRequests) {
            const empId = typeof req.employee_id === 'string' ? parseInt(req.employee_id, 10) : req.employee_id;
            if (!map[empId]) map[empId] = new Set();
            map[empId].add(req.request_date);
        }
        return map;
    }
}

module.exports = TurksScheduleTemplateController;