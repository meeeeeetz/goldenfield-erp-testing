class MetzelerDuesController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllDues() {
        const query = `
            SELECT 
                md.id,
                md.branch_category,
                md.item,
                md.status,
                md.created_by,
                md.created_at,
                md.updated_at
            FROM metzeler_dues md
            ORDER BY md.updated_at DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getDuesById(id) {
        const query = `
            SELECT 
                md.id,
                md.branch_category,
                md.item,
                md.status,
                md.created_by,
                md.created_at,
                md.updated_at
            FROM metzeler_dues md
            WHERE md.id = $1
        `;
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }

    async searchDues(query) {
        const searchQuery = `
            SELECT 
                md.id,
                md.branch_category,
                md.item,
                md.status,
                md.created_by,
                md.created_at,
                md.updated_at
            FROM metzeler_dues md
            WHERE md.id::text ILIKE $1
               OR md.branch_category ILIKE $1
               OR md.item ILIKE $1
            ORDER BY md.updated_at DESC
            LIMIT 50
        `;
        const result = await this.db.query(searchQuery, [`%${query}%`]);
        return result.rows;
    }

    async createDues({ branch_category, item, status, created_by }) {
        const query = `
            INSERT INTO metzeler_dues (branch_category, item, status, created_by)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        const result = await this.db.query(query, [
            branch_category,
            item,
            status || 'Active',
            created_by || null
        ]);
        return result.rows[0];
    }

    async updateDues(id, { branch_category, item, status }) {
        const updates = [];
        const values = [];
        let counter = 1;

        if (branch_category !== undefined) {
            updates.push(`branch_category = $${counter++}`);
            values.push(branch_category);
        }
        if (item !== undefined) {
            updates.push(`item = $${counter++}`);
            values.push(item);
        }
        if (status !== undefined) {
            updates.push(`status = $${counter++}`);
            values.push(status);
        }

        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        if (updates.length === 1) {
            return null;
        }

        const query = `
            UPDATE metzeler_dues
            SET ${updates.join(', ')}
            WHERE id = $${counter}
            RETURNING *
        `;
        const result = await this.db.query(query, values);
        return result.rows[0] || null;
    }

    async deleteDues(id) {
        const query = 'DELETE FROM metzeler_dues WHERE id = $1 RETURNING *';
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }
}

module.exports = MetzelerDuesController;