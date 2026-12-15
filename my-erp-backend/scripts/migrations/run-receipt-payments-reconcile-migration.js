const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const pool = require('../../config/database');

(async () => {
  try {
    const sqlPath = path.join(
      __dirname,
      '../../../my-erp-database/sales-and-marketing-database/sales-and-marketing-receipt-Issuance-database/receipt-payments-reconcile.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await pool.query(sql);
    console.log('Migration completed successfully: receipt-payments-reconcile.sql');

    const cols = await pool.query(
      `SELECT column_name, data_type, is_nullable, column_default
       FROM information_schema.columns
       WHERE table_name = 'receipt_payments' AND column_name = 'reconcile_status'`
    );
    console.log('receipt_payments.reconcile_status:', cols.rows.map(r => `${r.column_name}:${r.data_type}(${r.is_nullable}) default:${r.column_default}`).join(', '));
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
