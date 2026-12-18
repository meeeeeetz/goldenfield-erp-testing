const { Pool } = require('pg');
require('dotenv').config();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  try {
    // Replicate getAllEmployeeSummaries with no status filter
    const query = `
        WITH latest_comp AS (
            SELECT DISTINCT ON (employee_id) *
            FROM employee_compensation
            ORDER BY employee_id, compensation_id DESC
        )
        SELECT 
            ep.employee_id,
            ep.last_name,
            ep.first_name,
            ep.middle_name,
            ep.employment_status,
            ec.salary_pay_mode,
            ec.salary_amount
        FROM employee_profile ep
        LEFT JOIN latest_comp ec ON ep.employee_id = ec.employee_id
        LEFT JOIN organizational_structure os ON ep.employee_id = os.employee_assigned
        ORDER BY ep.created_at DESC
    `;
    const result = await pool.query(query);
    console.log('Row count:', result.rows.length);
    console.log('First 3 rows:', JSON.stringify(result.rows.slice(0, 3)));
  } catch(e) {
    console.error('ERROR:', e.message);
  } finally {
    pool.end();
  }
})();
