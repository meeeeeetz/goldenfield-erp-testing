const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    ssl: { rejectUnauthorized: false }
});

async function check() {
    const result = await pool.query('SELECT schedule_date, branch_code, shift_name, employee_id, employee_name, employee_code, department FROM turks_final_schedule WHERE schedule_date BETWEEN $1 AND $2 ORDER BY schedule_date, branch_code, shift_name LIMIT 50', ['2026-12-01', '2026-12-15']);
    console.log('Final Schedule:', JSON.stringify(result.rows, null, 2));
    console.log('Total rows:', result.rows.length);
    await pool.end();
}

check();