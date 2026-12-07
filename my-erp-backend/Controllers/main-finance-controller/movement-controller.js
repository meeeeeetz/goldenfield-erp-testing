class MovementController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllMovements() {
        const query = 'SELECT * FROM movements ORDER BY date DESC, created_at DESC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getMovementById(movementId) {
        const query = 'SELECT * FROM movements WHERE movement_id = $1';
        const result = await this.db.query(query, [movementId]);
        return result.rows[0];
    }

    async getNextMovementId() {
        const query = "SELECT movement_id FROM movements WHERE movement_id LIKE 'MovID-%' ORDER BY movement_id DESC LIMIT 1";
        const result = await this.db.query(query);
        if (result.rows.length > 0) {
            const lastId = result.rows[0].movement_id;
            const match = lastId.match(/MovID-(\d+)/);
            if (match) {
                const nextNum = parseInt(match[1]) + 1;
                return 'MovID-' + nextNum;
            }
        }
        return 'MovID-1';
    }

    async createMovement(movementData) {
        const { movement_id, date, source, recipient, amount, remarks, check_details, created_by } = movementData;
        const query = `
            INSERT INTO movements 
            (movement_id, date, source, recipient, amount, remarks, check_details, source_reconcile, recipient_reconcile, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'Unreconciled', 'Unreconciled', $8)
            RETURNING *
        `;
        const result = await this.db.query(query, [
            movement_id,
            date || null,
            source || null,
            recipient || null,
            amount || 0,
            remarks || null,
            check_details || null,
            created_by || null
        ]);
        return result.rows[0];
    }

    async updateMovement(movementId, movementData) {
        const { date, source, recipient, amount, remarks, check_details } = movementData;
        const query = `
            UPDATE movements 
            SET date = $2, source = $3, recipient = $4, amount = $5, remarks = $6, check_details = $7, updated_at = CURRENT_TIMESTAMP
            WHERE movement_id = $1
            RETURNING *
        `;
        const result = await this.db.query(query, [
            movementId,
            date || null,
            source || null,
            recipient || null,
            amount || 0,
            remarks || null,
            check_details || null
        ]);
        return result.rows[0];
    }

    async deleteMovement(movementId) {
        const query = 'DELETE FROM movements WHERE movement_id = $1 RETURNING *';
        const result = await this.db.query(query, [movementId]);
        return result.rows[0];
    }
}

module.exports = MovementController;
