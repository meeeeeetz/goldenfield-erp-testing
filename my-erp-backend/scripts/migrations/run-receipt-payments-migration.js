const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const pool = require('../../config/database');

(async () => {
  try {
    const sqlPath = path.join(
      __dirname,
      '../../../my-erp-database/sales-and-marketing-database/sales-and-marketing-receipt-Issuance-database/receipt-payments-tables.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await pool.query(sql);
    console.log('Migration completed successfully:', path.basename(sqlPath));

    const tables = await pool.query(
      `SELECT table_name FROM information_schema.tables
        WHERE table_name IN ('receipt_payments', 'receipt_payment_allocations') ORDER BY table_name`
    );
    console.log('Tables:', tables.rows.map(r => r.table_name).join(', '));

    const cols = await pool.query(
      `SELECT table_name, column_name, data_type FROM information_schema.columns
        WHERE table_name IN ('receipt_payments', 'receipt_payment_allocations')
        ORDER BY table_name, ordinal_position`
    );
    cols.rows.forEach(r => console.log(`  ${r.table_name}.${r.column_name} (${r.data_type})`));

    const idx = await pool.query(
      `SELECT indexname FROM pg_indexes
        WHERE tablename IN ('receipt_payments', 'receipt_payment_allocations')
        ORDER BY indexname`
    );
    console.log('Indexes:', idx.rows.map(r => r.indexname).join(', '));
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
