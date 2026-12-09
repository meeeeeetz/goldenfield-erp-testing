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
            
            const insertedRecords = [];
            
            for (const record of records) {
                const query = `
                    INSERT INTO thirteenth_month_pay (
                        employee_id, last_name, first_name, year, months_worked,
                        thirteenth_month, bonus, status, batch_id,
                        payment_date, approved_by, approved_at, remarks, created_by
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
                    RETURNING *
                `;
                const values = [
                    record.employee_id,
                    record.last_name,
                    record.first_name,
                    record.year || new Date().getFullYear(),
                    record.months_worked || 12,
                    record.thirteenth_month || 0,
                    record.bonus || 0,
                    record.status || 'Draft',
                    batchId,
                    record.payment_date || null,
                    record.approved_by || null,
                    record.approved_at || null,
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
            'payment_date', 'approved_by', 'approved_at', 'remarks'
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

    async updateThirteenthMonthPayStatus(id, status, approvedBy = null) {
        const query = `
            UPDATE thirteenth_month_pay 
            SET status = $1, approved_by = $2, approved_at = CASE WHEN $1 = 'Paid' OR $1 = 'Processed' THEN CURRENT_TIMESTAMP ELSE approved_at END, updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *
        `;
        const result = await this.db.query(query, [status, approvedBy, id]);
        return result.rows[0];
    }

    async updateBatchStatus(batchId, status, approvedBy = null) {
        const query = `
            UPDATE thirteenth_month_pay 
            SET status = $1, approved_by = $2, approved_at = CASE WHEN $1 = 'Paid' OR $1 = 'Processed' THEN CURRENT_TIMESTAMP ELSE approved_at END, updated_at = CURRENT_TIMESTAMP
            WHERE batch_id = $3
            RETURNING *
        `;
        const result = await this.db.query(query, [status, approvedBy, batchId]);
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
}

module.exports = ThirteenthMonthPayController;