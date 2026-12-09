const pool = require('../../config/database');

class VetSuppliesCategoryController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllCategories() {
        const query = 'SELECT * FROM vet_supplies_categories ORDER BY created_at DESC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getCategoryById(id) {
        const query = 'SELECT * FROM vet_supplies_categories WHERE id = $1';
        const result = await this.db.query(query, [id]);
        return result.rows[0];
    }

    async getCategoryByCode(categoryId) {
        const query = 'SELECT * FROM vet_supplies_categories WHERE category_id = $1';
        const result = await this.db.query(query, [categoryId]);
        return result.rows[0];
    }

    async addCategory(categoryData) {
        const { category_id, category_name, created_by } = categoryData;
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            
            let finalCategoryId = category_id;
            if (!finalCategoryId || finalCategoryId === '') {
                const idQuery = "SELECT COALESCE(MAX(CAST(SUBSTRING(category_id FROM '\\d+') AS INTEGER)), 0) + 1 as next_num FROM vet_supplies_categories";
                const idResult = await client.query(idQuery);
                finalCategoryId = 'VeSuCatID-' + idResult.rows[0].next_num;
            }

            // Check if category_id already exists, if so update instead
            const checkQuery = 'SELECT id FROM vet_supplies_categories WHERE category_id = $1';
            const checkResult = await client.query(checkQuery, [finalCategoryId]);
            
            let result;
            if (checkResult.rows.length > 0) {
                // Update existing
                const updateQuery = `
                    UPDATE vet_supplies_categories 
                    SET category_name = $1, created_by = $2
                    WHERE category_id = $3
                    RETURNING *
                `;
                result = await client.query(updateQuery, [category_name, created_by || null, finalCategoryId]);
            } else {
                // Insert new
                const insertQuery = `
                    INSERT INTO vet_supplies_categories 
                    (category_id, category_name, created_by) 
                    VALUES ($1, $2, $3)
                    RETURNING *
                `;
                result = await client.query(insertQuery, [
                    finalCategoryId,
                    category_name,
                    created_by || null
                ]);
            }
            
            await client.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async updateCategory(categoryId, categoryData) {
        const { category_id, category_name, created_by } = categoryData;
        const query = `
            UPDATE vet_supplies_categories 
            SET category_id = $1, category_name = $2, created_by = $3
            WHERE category_id = $4
            RETURNING *
        `;
        const result = await this.db.query(query, [
            category_id,
            category_name,
            created_by || null,
            categoryId
        ]);
        return result.rows[0];
    }

    async deleteCategory(categoryId) {
        const query = 'DELETE FROM vet_supplies_categories WHERE category_id = $1';
        const result = await this.db.query(query, [categoryId]);
        return result.rowCount > 0;
    }

    async getNextCategoryId() {
        const query = "SELECT MAX(CAST(SUBSTRING(category_id FROM '\\d+') AS INTEGER)) as max_num FROM vet_supplies_categories";
        const result = await this.db.query(query);
        const maxNum = result.rows[0]?.max_num || 0;
        return 'VeSuCatID-' + (maxNum + 1);
    }
}

module.exports = VetSuppliesCategoryController;
