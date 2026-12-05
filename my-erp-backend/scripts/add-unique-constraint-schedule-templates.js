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

async function migrate() {
    try {
        // Add unique constraint if not exists
        await pool.query(`
            ALTER TABLE turks_schedule_templates 
            ADD CONSTRAINT turks_schedule_templates_date_start_date_end_key 
            UNIQUE (date_start, date_end)
        `);
        console.log('Unique constraint added successfully.');
    } catch (error) {
        if (error.code === '42P07') {
            console.log('Constraint already exists.');
        } else {
            console.error('Migration error:', error.message);
        }
    } finally {
        await pool.end();
    }
}

migrate();