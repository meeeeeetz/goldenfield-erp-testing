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
    const result = await pool.query('SELECT branch_code, branch_name, status FROM turks_branches ORDER BY created_at');
    console.log('Branches:', JSON.stringify(result.rows, null, 2));
    await pool.end();
}

check();