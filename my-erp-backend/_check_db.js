const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  try {
    const ep = await pool.query('SELECT count(*) FROM employee_profile');
    console.log('employee_profile count:', ep.rows[0].count);

    const tmp = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
    console.log('Tables:', tmp.rows.map(r => r.table_name).join(', '));

    // Check if employee_profile has any rows with sample data
    const sample = await pool.query('SELECT employee_id, last_name, first_name, employment_status FROM employee_profile LIMIT 5');
    console.log('Sample rows:', JSON.stringify(sample.rows));
  } catch(e) {
    console.error('ERROR:', e.message);
  } finally {
    pool.end();
  }
})();
