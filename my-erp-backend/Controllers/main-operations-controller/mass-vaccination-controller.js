const pool = require('../../config/database');

class MassVaccinationController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getVaccinationsByBuilding(buildingId) {
        const query = `
            SELECT id, building_id, building_name, date::text as date, vaccine, vaccine_qty, vaccine_unit, water, blue_pcs, time_finish_mixing, time_at_the_end, time_empty, created_by, created_at, updated_at
            FROM mass_vaccinations
            WHERE building_id = $1
            ORDER BY date DESC, created_at DESC
        `;
        const result = await this.db.query(query, [buildingId]);
        return result.rows;
    }

    async getLastVaccination(buildingId) {
        const query = `
            SELECT id, building_id, building_name, date::text as date, vaccine, vaccine_qty, vaccine_unit, water, blue_pcs, time_finish_mixing, time_at_the_end, time_empty, created_by, created_at, updated_at
            FROM mass_vaccinations
            WHERE building_id = $1
            ORDER BY date DESC, created_at DESC
            LIMIT 1
        `;
        const result = await this.db.query(query, [buildingId]);
        return result.rows[0] || null;
    }

    async saveVaccinations(records) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');

            const saved = [];
            for (const record of records) {
                const { building_id, building_name, date, vaccine, vaccine_qty, vaccine_unit, water, blue_pcs, time_finish_mixing, time_at_the_end, time_empty, created_by } = record;
                const query = `
                    INSERT INTO mass_vaccinations
                    (building_id, building_name, date, vaccine, vaccine_qty, vaccine_unit, water, blue_pcs, time_finish_mixing, time_at_the_end, time_empty, created_by)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                    RETURNING *
                `;
                const result = await client.query(query, [
                    building_id,
                    building_name,
                    date || null,
                    vaccine || null,
                    vaccine_qty || null,
                    vaccine_unit || null,
                    water || null,
                    blue_pcs || null,
                    time_finish_mixing || null,
                    time_at_the_end || null,
                    time_empty || null,
                    created_by || null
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

    async getAllVaccinations() {
        const query = `
            SELECT id, building_id, building_name, date::text as date, vaccine, vaccine_qty, vaccine_unit, water, blue_pcs, time_finish_mixing, time_at_the_end, time_empty, created_by, created_at, updated_at
            FROM mass_vaccinations
            ORDER BY date DESC, created_at DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async updateVaccination(id, data) {
        const { date, vaccine, vaccine_qty, vaccine_unit, water, blue_pcs, time_finish_mixing, time_at_the_end, time_empty } = data;
        const query = `
            UPDATE mass_vaccinations
            SET date = $1, vaccine = $2, vaccine_qty = $3, vaccine_unit = $4, water = $5, blue_pcs = $6,
                time_finish_mixing = $7, time_at_the_end = $8, time_empty = $9, updated_at = CURRENT_TIMESTAMP
            WHERE id = $10
            RETURNING *
        `;
        const result = await this.db.query(query, [
            date || null,
            vaccine || null,
            vaccine_qty || null,
            vaccine_unit || null,
            water || null,
            blue_pcs || null,
            time_finish_mixing || null,
            time_at_the_end || null,
            time_empty || null,
            id
        ]);
        return result.rows[0] || null;
    }
}

module.exports = MassVaccinationController;
