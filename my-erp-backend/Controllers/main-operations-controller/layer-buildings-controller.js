const pool = require('../../config/database');

function parseNumeric(val) {
  if (val == null || val === '') return null;
  const n = parseFloat(String(val).replace(/,/g, ''));
  return Number.isNaN(n) ? null : n;
}

class LayerBuildingsController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllReports() {
        const query = `
            SELECT 
                r.*,
                COALESCE(json_agg(
                json_build_object(
                    'medication_id', m.medication_id,
                    'medication_type', m.medication_type,
                    'quantity', m.quantity,
                    'unit', m.unit,
                    'water_ratio', m.water_ratio,
                    'time_start', m.time_start,
                    'time_finish', m.time_finish
                )
            ) FILTER (WHERE m.medication_id IS NOT NULL), '[]') as medications
            FROM daily_layer_reports r
            LEFT JOIN daily_layer_medications m ON m.report_id = r.id
            GROUP BY r.id
            ORDER BY r.date DESC, r.created_at DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getReportById(reportId) {
        const reportQuery = 'SELECT * FROM daily_layer_reports WHERE id = $1';
        const reportResult = await this.db.query(reportQuery, [reportId]);
        if (!reportResult.rows.length) return null;

        const report = reportResult.rows[0];

        const medsQuery = 'SELECT * FROM daily_layer_medications WHERE report_id = $1 ORDER BY medication_id';
        const medsResult = await this.db.query(medsQuery, [reportId]);

        return {
            ...report,
            medications: medsResult.rows
        };
    }

    async getReportByBuildingDate(buildingId, date) {
        const query = `
            SELECT id, building_id, date
            FROM daily_layer_reports
            WHERE building_id = $1 AND date = $2
            LIMIT 1
        `;
        const result = await this.db.query(query, [buildingId, date]);
        return result.rows[0] || null;
    }

    async getPreviousReport(buildingId, beforeDate) {
        const query = `
            SELECT * FROM daily_layer_reports
            WHERE building_id = $1 AND date < $2
            ORDER BY date DESC
            LIMIT 1
        `;
        const result = await this.db.query(query, [buildingId, beforeDate]);
        return result.rows[0] || null;
    }

    async saveReport(reportData) {
        const { 
            building_id, date, mortalities, electricity_reading, water_reading,
            production_reading, created_by, medications
        } = reportData;

        const client = await this.db.connect();
        try {
            await client.query('BEGIN');

            const existing = await client.query(
                'SELECT id FROM daily_layer_reports WHERE building_id = $1 AND date = $2 LIMIT 1',
                [building_id, date]
            );
            if (existing.rowCount > 0) {
                await client.query('ROLLBACK');
                const error = new Error('A report for this building and date already exists');
                error.status = 409;
                throw error;
            }

            const previous = await client.query(
                `SELECT electricity_reading, water_reading FROM daily_layer_reports
                 WHERE building_id = $1 AND date < $2
                 ORDER BY date DESC LIMIT 1`,
                [building_id, date]
            );

            let actual_electric_consumption = null;
            let actual_water_consumption = null;

            if (previous.rows.length > 0) {
                const prev = previous.rows[0];
                const todayElec = parseNumeric(electricity_reading);
                const yesterdayElec = parseNumeric(prev.electricity_reading);
                const todayWater = parseNumeric(water_reading);
                const yesterdayWater = parseNumeric(prev.water_reading);

                if (todayElec !== null && yesterdayElec !== null) {
                    actual_electric_consumption = todayElec - yesterdayElec;
                }
                if (todayWater !== null && yesterdayWater !== null) {
                    actual_water_consumption = todayWater - yesterdayWater;
                }
            }

            const reportQuery = `
                INSERT INTO daily_layer_reports 
                (building_id, date, morta_normal, morta_sipon, morta_prolapse, morta_others, morta_culled,
                 electricity_reading, water_reading, production_reading, created_by,
                 actual_electric_consumption, actual_water_consumption)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
                RETURNING *
            `;
            const reportResult = await client.query(reportQuery, [
                building_id,
                date,
                mortalities?.normal || 0,
                mortalities?.sipon || 0,
                mortalities?.prolapse || 0,
                mortalities?.others || 0,
                mortalities?.culled || 0,
                electricity_reading || null,
                water_reading || null,
                production_reading || null,
                created_by || null,
                actual_electric_consumption || null,
                actual_water_consumption || null
            ]);

            const reportId = reportResult.rows[0].id;

            if (medications && Array.isArray(medications) && medications.length > 0) {
                for (const med of medications) {
                    if (!med.type) continue;
                    const medQuery = `
                        INSERT INTO daily_layer_medications 
                        (report_id, medication_type, quantity, unit, water_ratio, time_start, time_finish)
                        VALUES ($1, $2, $3, $4, $5, $6, $7)
                    `;
                    await client.query(medQuery, [
                        reportId,
                        med.type,
                        med.quantity || null,
                        med.unit || null,
                        med.water_ratio || null,
                        med.time_start || null,
                        med.time_finish || null
                    ]);
                }
            }

            await client.query('COMMIT');
            return reportResult.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async getAllBuildings() {
        await this.db.query('ALTER TABLE layer_buildings ADD COLUMN IF NOT EXISTS total_population VARCHAR(50)');
        const query = 'SELECT * FROM layer_buildings ORDER BY created_at DESC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getBuildingById(buildingId) {
        const query = 'SELECT * FROM layer_buildings WHERE building_id = $1';
        const result = await this.db.query(query, [buildingId]);
        return result.rows[0];
    }

    async getActiveBuildings() {
        await this.db.query('ALTER TABLE layer_buildings ADD COLUMN IF NOT EXISTS total_population VARCHAR(50)');
        const query = "SELECT * FROM layer_buildings WHERE status = 'Active' ORDER BY building_name";
        const result = await this.db.query(query);
        return result.rows;
    }

    async getFeedsConsumed(buildingId) {
        const query = `
            SELECT feuse_id, building_tracking_receipt, category, unit, quantity, feed_time, date, last_updated, status, created_by
            FROM feed_inventory
            WHERE source_type = 'consumption' AND building_tracking_receipt = $1
            ORDER BY date DESC, id DESC
        `;
        const result = await this.db.query(query, [`B-${buildingId}`]);
        return result.rows;
    }

    async getNextBuildingId() {
        const query = 'SELECT building_id FROM layer_buildings ORDER BY building_id DESC LIMIT 1';
        const result = await this.db.query(query);
        if (result.rows.length > 0) {
            const lastId = result.rows[0].building_id;
            const match = lastId.match(/BldgID-(\d+)/);
            if (match) {
                const nextNum = parseInt(match[1], 10) + 1;
                return 'BldgID-' + String(nextNum).padStart(3, '0');
            }
        }
        return 'BldgID-001';
    }

    async createBuilding(buildingData) {
        await this.db.query('ALTER TABLE layer_buildings ADD COLUMN IF NOT EXISTS total_population VARCHAR(50)');
        const { building_id, building_name, date_of_arrival, age_of_arrival, total_population, status, created_by } = buildingData;
        const query = `
            INSERT INTO layer_buildings (building_id, building_name, date_of_arrival, age_of_arrival, total_population, status, created_by, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
            RETURNING *
        `;
        const result = await this.db.query(query, [
            building_id,
            building_name,
            date_of_arrival || null,
            age_of_arrival || null,
            total_population || null,
            status || 'Active',
            created_by || null
        ]);
        return result.rows[0];
    }

    async updateBuilding(buildingId, buildingData) {
        await this.db.query('ALTER TABLE layer_buildings ADD COLUMN IF NOT EXISTS total_population VARCHAR(50)');
        const { building_name, date_of_arrival, age_of_arrival, total_population, status } = buildingData;
        const query = `
            UPDATE layer_buildings
            SET building_name = $1, date_of_arrival = $2, age_of_arrival = $3, total_population = $4, status = $5, updated_at = CURRENT_TIMESTAMP
            WHERE building_id = $6
            RETURNING *
        `;
        const result = await this.db.query(query, [building_name, date_of_arrival || null, age_of_arrival || null, total_population || null, status, buildingId]);
        return result.rows[0];
    }

    async deleteBuilding(buildingId) {
        const query = 'DELETE FROM layer_buildings WHERE building_id = $1';
        const result = await this.db.query(query, [buildingId]);
        return result.rowCount > 0;
    }
}

module.exports = LayerBuildingsController;
