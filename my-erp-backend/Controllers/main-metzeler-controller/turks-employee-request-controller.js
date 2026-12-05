class TurksEmployeeRequestController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async saveRequests(requestData, createdBy) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            const saved = [];
            for (const item of requestData) {
                const query = `
                    INSERT INTO turks_employee_requests 
                    (branch_code, schedule_date, pax, employee_id, employee_code, employee_name, department, request_date, created_by)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                    RETURNING *
                `;
                const result = await client.query(query, [
                    item.branch_code,
                    item.date,
                    item.pax,
                    item.employee_id,
                    item.employee_code,
                    item.employee_name,
                    item.department,
                    item.request_date,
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

    async getRequestsByDateRange(dateStart, dateEnd) {
        const query = `
            SELECT * FROM turks_employee_requests
            WHERE request_date BETWEEN $1 AND $2
            ORDER BY request_date, branch_code
        `;
        const result = await this.db.query(query, [dateStart, dateEnd]);
        return result.rows;
    }

    async deleteRequest(id) {
        const query = 'DELETE FROM turks_employee_requests WHERE id = $1 RETURNING *';
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }
}

module.exports = TurksEmployeeRequestController;