const { v4: uuidv4 } = require('uuid');

class ThirteenthMonthPayController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllThirteenthMonthPay() {
        const query = 'SELECT * FROM thirteenth_month_pay ORDER BY created_at DESC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getThirteenthMonthPayByYear(year) {
        const query = 'SELECT * FROM thirteenth_month_pay WHERE year = $1 ORDER BY created_at DESC';
        const result = await this.db.query(query, [year]);
        return result.rows;
    }

    async getThirteenthMonthPayByEmployee(employeeId) {
        const query = 'SELECT * FROM thirteenth_month_pay WHERE employee_id = $1 ORDER BY year DESC';
        const result = await this.db.query(query, [employeeId]);
        return result.rows;
    }

    async getThirteenthMonthPayByBatch(batchId) {
        const query = 'SELECT * FROM thirteenth_month_pay WHERE batch_id = $1 ORDER BY created_at DESC';
        const result = await this.db.query(query, [batchId]);
        return result.rows;
    }

    async getThirteenthMonthPayById(id) {
        const query = 'SELECT * FROM thirteenth_month_pay WHERE id = $1';
        const result = await this.db.query(query, [id]);
        return result.rows[0];
    }

    async createThirteenthMonthPay(data) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            const batchId = data.batch_id || await this.generateBatchId(client);
            
            const records = data.records || [];
            const createdBy = data.created_by || 'System';
            const year = records[0]?.year || new Date().getFullYear();
            const employeeIds = records.map(r => r.employee_id).filter(Boolean);
            
            // Fetch monthly data to calculate months_worked
            let monthsWorkedMap = {};
            if (employeeIds.length > 0) {
                const monthlyData = await this._getMonthlyDataForMonthsWorked(client, employeeIds, year);
                monthsWorkedMap = this._calculateMonthsWorked(monthlyData);
            }
            
            const insertedRecords = [];
            
            for (const record of records) {
                const monthsWorked = monthsWorkedMap[record.employee_id] || 12;
                
                const query = `
                    INSERT INTO thirteenth_month_pay (
                        employee_id, last_name, first_name, year, months_worked,
                        thirteenth_month, bonus, status, batch_id,
                        payment_date, remarks, created_by
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                    RETURNING *
                `;
                const values = [
                    record.employee_id,
                    record.last_name,
                    record.first_name,
                    record.year || new Date().getFullYear(),
                    monthsWorked,
                    record.thirteenth_month || 0,
                    record.bonus || 0,
                    record.status || 'Draft',
                    batchId,
                    record.payment_date || null,
                    record.remarks || null,
                    createdBy
                ];
                const result = await client.query(query, values);
                insertedRecords.push(result.rows[0]);
            }
            
            await client.query('COMMIT');
            return { batch_id: batchId, records: insertedRecords };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async _getMonthlyDataForMonthsWorked(client, employeeIds, year) {
        const startDate = `${year}-01-01`;
        const endDate = `${year}-12-31`;
        
        const attendanceQuery = `
            SELECT 
                employee_id,
                EXTRACT(MONTH FROM date)::int AS month,
                COALESCE(SUM(actual_payable_hours), 0) / 8 AS days_worked
            FROM attendance_log
            WHERE employee_id = ANY($1::text[])
                AND date >= $2
                AND date <= $3
                AND time_in IS NOT NULL
                AND time_out IS NOT NULL
                AND status NOT IN ('Rejected', 'Pending')
            GROUP BY employee_id, EXTRACT(MONTH FROM date)
            ORDER BY employee_id, month ASC
        `;
        const attendanceResult = await client.query(attendanceQuery, [employeeIds, startDate, endDate]);
        
        const attendanceByEmployee = new Map();
        attendanceResult.rows.forEach(row => {
            if (!attendanceByEmployee.has(row.employee_id)) {
                attendanceByEmployee.set(row.employee_id, []);
            }
            attendanceByEmployee.get(row.employee_id).push({
                month: row.month,
                daysWorked: Number(row.days_worked) || 0
            });
        });
        
        return attendanceByEmployee;
    }

    _calculateMonthsWorked(attendanceByEmployee) {
        const result = {};
        attendanceByEmployee.forEach((months, empId) => {
            let count = 0;
            months.forEach(m => {
                if (m.daysWorked > 0) count++;
            });
            result[empId] = count;
        });
        return result;
    }

    async generateBatchId(client) {
        const result = await client.query('SELECT generate_thirteenth_month_batch_id() as batch_id');
        return result.rows[0].batch_id;
    }

    async updateThirteenthMonthPay(id, data) {
        const fields = [];
        const values = [];
        let paramCount = 1;
        
        const allowedFields = [
            'last_name', 'first_name', 'year', 'months_worked',
            'thirteenth_month', 'bonus', 'status', 'batch_id',
            'payment_date', 'remarks'
        ];
        
        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = $${paramCount}`);
                values.push(data[field]);
                paramCount++;
            }
        }
        
        if (fields.length === 0) {
            throw new Error('No valid fields to update');
        }
        
        values.push(id);
        
        const query = `
            UPDATE thirteenth_month_pay 
            SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $${paramCount}
            RETURNING *
        `;
        
        const result = await this.db.query(query, values);
        return result.rows[0];
    }

    async updateThirteenthMonthPayStatus(id, status) {
        const query = `
            UPDATE thirteenth_month_pay 
            SET status = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `;
        const result = await this.db.query(query, [status, id]);
        return result.rows[0];
    }

    async updateBatchStatus(batchId, status) {
        const query = `
            UPDATE thirteenth_month_pay 
            SET status = $1, updated_at = CURRENT_TIMESTAMP
            WHERE batch_id = $2
            RETURNING *
        `;
        const result = await this.db.query(query, [status, batchId]);
        return result.rows;
    }

    async deleteThirteenthMonthPay(id) {
        const query = 'DELETE FROM thirteenth_month_pay WHERE id = $1 RETURNING *';
        const result = await this.db.query(query, [id]);
        return result.rows[0];
    }

    async deleteBatch(batchId) {
        const query = 'DELETE FROM thirteenth_month_pay WHERE batch_id = $1 RETURNING *';
        const result = await this.db.query(query, [batchId]);
        return result.rows;
    }

    async getThirteenthMonthPaySummary(year) {
        const query = `
            SELECT 
                COUNT(*) as total_employees,
                COALESCE(SUM(thirteenth_month), 0) as total_13th_month,
                COALESCE(SUM(bonus), 0) as total_bonus,
                COALESCE(SUM(total_amount), 0) as grand_total
            FROM thirteenth_month_pay
            WHERE year = $1
        `;
        const result = await this.db.query(query, [year]);
        return result.rows[0];
    }

    async getThirteenthMonthPayTotalsByStatus(year) {
        const query = `
            SELECT 
                status,
                COUNT(*) as count,
                COALESCE(SUM(thirteenth_month), 0) as total_13th_month,
                COALESCE(SUM(bonus), 0) as total_bonus,
                COALESCE(SUM(total_amount), 0) as grand_total
            FROM thirteenth_month_pay
            WHERE year = $1
            GROUP BY status
        `;
        const result = await this.db.query(query, [year]);
        return result.rows;
    }

    async getThirteenthMonthTotalsByEmployee() {
        const query = `
            SELECT 
                employee_id,
                COALESCE(SUM(thirteenth_month), 0) as total_13th_month,
                COALESCE(SUM(bonus), 0) as total_bonus,
                COALESCE(SUM(total_amount), 0) as grand_total
            FROM thirteenth_month_pay
            GROUP BY employee_id
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getProratedPaidToDate(year) {
        const query = `
            SELECT 
                COALESCE(SUM(thirteenth_month), 0) as total_13th_month,
                COALESCE(SUM(bonus), 0) as total_bonus,
                COALESCE(SUM(total_amount), 0) as grand_total,
                COUNT(*) as count
            FROM thirteenth_month_pay
            WHERE year = $1 AND status = 'Paid'
        `;
        const result = await this.db.query(query, [year]);
        const row = result.rows[0] || {};
        return {
            total_13th_month: parseFloat(Number(row.total_13th_month).toFixed(2)),
            total_bonus: parseFloat(Number(row.total_bonus).toFixed(2)),
            grand_total: parseFloat(Number(row.grand_total).toFixed(2)),
            count: parseInt(row.count, 10)
        };
    }

    async getLastYearTotalPayouts(lastYear) {
        const query = `
            SELECT 
                COALESCE(SUM(thirteenth_month), 0) as total_13th_month,
                COALESCE(SUM(bonus), 0) as total_bonus,
                COALESCE(SUM(total_amount), 0) as grand_total,
                COUNT(*) as count
            FROM thirteenth_month_pay
            WHERE year = $1
        `;
        const result = await this.db.query(query, [lastYear]);
        const row = result.rows[0] || {};
        return {
            total_13th_month: parseFloat(Number(row.total_13th_month).toFixed(2)),
            total_bonus: parseFloat(Number(row.total_bonus).toFixed(2)),
            grand_total: parseFloat(Number(row.grand_total).toFixed(2)),
            count: parseInt(row.count, 10)
        };
    }

    async createBatchPayrollFrom13thMonth(batchId, createdBy) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            // Get next batch reference (BtPaRol-N format)
            const batchRefResult = await client.query("SELECT nextval('batch_payroll_seq') AS next_num");
            const nextNum = batchRefResult.rows[0]?.next_num;
            if (!nextNum) throw new Error('Failed to generate batch reference');
            const batchReference = 'BtPaRol-' + String(nextNum);
            
            // Get 13th month pay records for this batch
            const recordsQuery = `
                SELECT * FROM thirteenth_month_pay WHERE batch_id = $1
            `;
            const recordsResult = await client.query(recordsQuery, [batchId]);
            const records = recordsResult.rows;
            
            if (!records || records.length === 0) {
                throw new Error('No 13th month pay records found for this batch');
            }
            
            const year = records[0].year;
            const payPeriodStart = new Date(year, 0, 1); // Jan 1
            const payPeriodEnd = new Date(year, 11, 31); // Dec 31
            
            const payrollCount = records.length;
            const totalGrossPay = records.reduce((sum, r) => sum + Number(r.total_amount || 0), 0);
            const totalGrossDeduction = 0;
            const totalNetPay = totalGrossPay;
            
            // Insert into batch_payroll
            const batchQuery = `
                INSERT INTO batch_payroll (
                    batch_reference, date_start, date_end, pay_period_start, pay_period_end,
                    payroll_count, total_gross_pay, total_gross_deduction, total_net_pay, status
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Paid')
                RETURNING *
            `;
            const batchValues = [
                batchReference,
                payPeriodStart,
                payPeriodEnd,
                payPeriodStart,
                payPeriodEnd,
                payrollCount,
                totalGrossPay.toFixed(2),
                totalGrossDeduction.toFixed(2),
                totalNetPay.toFixed(2)
            ];
            const batchResult = await client.query(batchQuery, batchValues);
            const batch = batchResult.rows[0];

            // Create payroll transaction rows for each 13th month record and link via batch_payroll_items
            for (const record of records) {
                const totalAmount = Number(record.total_amount || 0);
                const payrollResult = await client.query(`
                    INSERT INTO payroll (
                        employee_id, date_start, date_end, total_days_worked, total_overtime_hours,
                        total_allowance, total_leaves_usage, regular_holiday, special_holiday,
                        total_income_tax, total_sss_payment, total_sss_loan_payment,
                        total_philhealth_payment, total_pagibig_payment, total_pagibig_loan_payment,
                        total_cash_loan_deductions, starting_cash_loan, ending_cash_loan,
                        total_losses_damages, starting_losses_damages, ending_losses_damages,
                        net_pay, status, gross_pay, gross_deduction
                    ) VALUES ($1, $2, $3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, $4, $5, $6, $7)
                    RETURNING payroll_id
                `, [
                    record.employee_id,
                    payPeriodStart,
                    payPeriodEnd,
                    totalAmount.toFixed(2),
                    'Paid',
                    totalAmount.toFixed(2),
                    0
                ]);
                const payrollId = payrollResult.rows[0].payroll_id;

                await client.query(
                    `INSERT INTO batch_payroll_items (batch_payroll_id, payroll_id, employee_id) VALUES ($1, $2, $3)`,
                    [batch.batch_payroll_id, payrollId, record.employee_id]
                );
            }

            // Update 13th month pay records with the batch_payroll reference
            await client.query(
                `UPDATE thirteenth_month_pay SET batch_id = $1, status = 'Paid' WHERE batch_id = $2`,
                [batchReference, batchId]
            );
            
            // Create expense record for 13th month pay
            await this._create13thMonthExpense(client, batchReference, year, payrollCount, totalGrossPay);
            
            await client.query('COMMIT');
            return batch;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async _create13thMonthExpense(client, trackingId, year, employeeCount, totalAmount) {
        // Get next expense list ID (ExLiID-N format)
        const expenseIdResult = await client.query(
            "SELECT MAX(CAST(SUBSTRING(expense_list_id FROM '[0-9]+') AS INTEGER)) as max_num FROM expenses"
        );
        const maxNum = expenseIdResult.rows[0]?.max_num || 0;
        const expenseListId = 'ExLiID-' + String(maxNum + 1).padStart(6, '0');
        
        const date = new Date().toISOString().split('T')[0]; // Today's date
        const accountingCode = '5120';
        const expenseType = 'Direct Farm Labor & Overtime';
        const description = `13th month pay for the year ${year}`;
        const remarks = `${employeeCount} Employees at the end of the year`;
        
        const expenseQuery = `
            INSERT INTO expenses (
                expense_list_id, tracking_id, date, accounting_code, expense_type,
                description, remarks, total_amount, account_source, cleared_date,
                status, reconcile_status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;
        const expenseValues = [
            expenseListId,
            trackingId, // tracking_id = BtPaRol-XX
            date,
            accountingCode,
            expenseType,
            description,
            remarks,
            totalAmount.toFixed(2),
            null, // account_source
            null, // cleared_date
            'Pending', // status
            'Unreconciled' // reconcile_status
        ];
        
        await client.query(expenseQuery, expenseValues);
    }
}

module.exports = ThirteenthMonthPayController;