class TurksBranchShiftsController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async saveShifts(branchCode, shiftsData, createdBy) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            // Delete existing shifts for this branch
            await client.query('DELETE FROM turks_branch_shifts WHERE branch_code = $1', [branchCode]);
            
            // Insert new shifts
            const saved = [];
            for (let i = 0; i < shiftsData.length; i++) {
                const shift = shiftsData[i];
                const query = `
                    INSERT INTO turks_branch_shifts 
                    (branch_code, shift_name, time_start, time_end, sort_order, created_by)
                    VALUES ($1, $2, $3, $4, $5, $6)
                    RETURNING *
                `;
                const result = await client.query(query, [
                    branchCode,
                    shift.shift_name,
                    shift.time_start,
                    shift.time_end,
                    i,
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

    async getAllShifts() {
        const query = `
            SELECT * FROM turks_branch_shifts
            ORDER BY branch_code, sort_order, id
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getShiftsByBranch(branchCode) {
        const query = `
            SELECT * FROM turks_branch_shifts
            WHERE branch_code = $1
            ORDER BY sort_order, id
        `;
        const result = await this.db.query(query, [branchCode]);
        return result.rows;
    }

    async deleteShift(id) {
        const query = 'DELETE FROM turks_branch_shifts WHERE id = $1 RETURNING *';
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }
}

module.exports = TurksBranchShiftsController;