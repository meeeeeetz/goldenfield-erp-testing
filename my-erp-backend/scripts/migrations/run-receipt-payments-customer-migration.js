const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const pool = require('../../config/database');

(async () => {
  try {
    const sqlPath = path.join(
      __dirname,
      '../../../my-erp-database/sales-and-marketing-database/sales-and-marketing-receipt-Issuance-database/receipt-payments-customer.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await pool.query(sql);
    console.log('Migration completed successfully:', path.basename(sqlPath));

    const cols = await pool.query(
      `SELECT column_name, data_type FROM information_schema.columns
        WHERE table_name = 'receipt_payments' ORDER BY ordinal_position`
    );
    console.log('receipt_payments columns:', cols.rows.map(r => `${r.column_name}:${r.data_type}`).join(', '));

    const idx = await pool.query(
      `SELECT indexname FROM pg_indexes WHERE tablename = 'receipt_payments' ORDER BY indexname`
    );
    console.log('Indexes:', idx.rows.map(r => r.indexname).join(', '));

    const counts = await pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(customer)::int AS with_customer,
              COUNT(*) FILTER (WHERE unapplied_amount > 0)::int AS with_unapplied
       FROM receipt_payments`
    );
    console.log('receipt_payments stats:', JSON.stringify(counts.rows[0]));
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
