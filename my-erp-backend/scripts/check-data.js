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
    const employees = await pool.query('SELECT id, employee_code, employee_name, employee_department, status FROM turks_employees WHERE status = $1', ['Active']);
    console.log('Active Employees:', JSON.stringify(employees.rows, null, 2));

    const branches = await pool.query('SELECT branch_code, branch_name, status FROM turks_branches WHERE status = $1', ['Active']);
    console.log('Active Branches:', JSON.stringify(branches.rows, null, 2));

    await pool.end();
}

check();