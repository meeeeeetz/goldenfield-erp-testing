class TurksFinalScheduleController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async saveSchedule(scheduleData, createdBy) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            const saved = [];
            for (const item of scheduleData) {
                const query = `
                    INSERT INTO turks_final_schedule 
                    (schedule_date, branch_code, shift_name, employee_id, employee_code, employee_name, department, created_by)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    ON CONFLICT (schedule_date, branch_code, shift_name, employee_id) 
                    DO UPDATE SET
                        employee_code = EXCLUDED.employee_code,
                        employee_name = EXCLUDED.employee_name,
                        department = EXCLUDED.department,
                        updated_at = NOW()
                    RETURNING *
                `;
                const result = await client.query(query, [
                    item.schedule_date,
                    item.branch_code,
                    item.shift_name,
                    item.employee_id,
                    item.employee_code,
                    item.employee_name,
                    item.department,
                    createdBy || null
                ]);
                saved.push(result.rows[0]);
            }
            
            await client.query('COMMIT');
            return saved;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async getByDateRange(dateStart, dateEnd) {
        const query = `
            SELECT
                id,
                TO_CHAR(schedule_date, 'YYYY-MM-DD') AS schedule_date,
                branch_code,
                shift_name,
                employee_id,
                employee_code,
                employee_name,
                department,
                created_by,
                created_at,
                updated_at
            FROM turks_final_schedule
            WHERE schedule_date BETWEEN $1 AND $2
            ORDER BY schedule_date, branch_code, shift_name
        `;
        const result = await this.db.query(query, [dateStart, dateEnd]);
        return result.rows;
    }

    async deleteByDateRange(dateStart, dateEnd) {
        const query = `
            DELETE FROM turks_final_schedule
            WHERE schedule_date BETWEEN $1 AND $2
            RETURNING *
        `;
        const result = await this.db.query(query, [dateStart, dateEnd]);
        return result.rows;
    }

    async getEmployeeDutyCounts() {
        const query = `
            SELECT 
                employee_id,
                employee_name,
                employee_code,
                department,
                COUNT(*) as duty_count
            FROM turks_final_schedule
            GROUP BY employee_id, employee_name, employee_code, department
            ORDER BY duty_count DESC, employee_name
        `;
        const result = await this.db.query(query);
        return result.rows;
    }
}

module.exports = TurksFinalScheduleController;