const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const pool = require('../../config/database');

(async () => {
  try {
    const sqlPath = path.join(
      __dirname,
      '../../../my-erp-database/finance-database/loan-transactions-source-id-length.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await pool.query(sql);
    console.log('Migration completed successfully: loan-transactions-source-id-length.sql');

    const cols = await pool.query(
      `SELECT column_name, data_type, character_maximum_length
       FROM information_schema.columns
       WHERE table_name = 'loan_transactions' AND column_name = 'source_id'`
    );
    console.log('loan_transactions.source_id:', cols.rows.map(r => `${r.column_name}:${r.data_type}(${r.character_maximum_length})`).join(', '));
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
