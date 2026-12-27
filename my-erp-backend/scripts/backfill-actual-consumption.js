const { Pool } = require('pg');
require('dotenv').config();
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: false });

function parseNumeric(val) {
  if (val == null || val === '') return null;
  const n = parseFloat(String(val).replace(/,/g, ''));
  return Number.isNaN(n) ? null : n;
}

(async () => {
  // 1. Add columns if not exist (idempotent)
  await pool.query(`
    ALTER TABLE IF EXISTS daily_layer_reports
      ADD COLUMN IF NOT EXISTS actual_electric_consumption VARCHAR(50),
      ADD COLUMN IF NOT EXISTS actual_water_consumption VARCHAR(50);
  `);
  console.log('Columns ensured: actual_electric_consumption, actual_water_consumption');

  // 2. Fetch all reports ordered by building and date
  const { rows } = await pool.query(`
    SELECT id, building_id, date, electricity_reading, water_reading
    FROM daily_layer_reports
    ORDER BY building_id, date
  `);

  // Group by building
  const byBuilding = {};
  for (const r of rows) {
    if (!byBuilding[r.building_id]) byBuilding[r.building_id] = [];
    byBuilding[r.building_id].push(r);
  }

  let updated = 0;
  let skipped = 0;

  for (const [, buildingReports] of Object.entries(byBuilding)) {
    buildingReports.sort((a, b) => new Date(a.date) - new Date(b.date));

    for (let i = 1; i < buildingReports.length; i++) {
      const today = buildingReports[i];
      const yesterday = buildingReports[i - 1];

      const todayElec = parseNumeric(today.electricity_reading);
      const yesterdayElec = parseNumeric(yesterday.electricity_reading);
      const todayWater = parseNumeric(today.water_reading);
      const yesterdayWater = parseNumeric(yesterday.water_reading);

      const elecConsumption =
        todayElec !== null && yesterdayElec !== null ? todayElec - yesterdayElec : null;
      const waterConsumption =
        todayWater !== null && yesterdayWater !== null ? todayWater - yesterdayWater : null;

      if (elecConsumption === null && waterConsumption === null) {
        skipped++;
        continue;
      }

      await pool.query(
        `UPDATE daily_layer_reports
           SET actual_electric_consumption = $1, actual_water_consumption = $2
         WHERE id = $3`,
        [elecConsumption, waterConsumption, today.id]
      );
      updated++;
    }
  }

  console.log(`Backfill complete. Updated: ${updated}, Skipped (insufficient data): ${skipped}, Total reports: ${rows.length}`);
  await pool.end();
  process.exit(0);
})();
