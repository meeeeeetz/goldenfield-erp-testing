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
    const result = await pool.query('SELECT branch_code, shift_name, time_start, time_end, sort_order FROM turks_branch_shifts ORDER BY branch_code, sort_order');
    console.log('Branch Shifts:', JSON.stringify(result.rows, null, 2));
    await pool.end();
}

check();