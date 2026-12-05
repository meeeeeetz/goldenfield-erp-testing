const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
(async()=>{
  const batches = (await p.query('SELECT id, pay_period_start, pay_period_end FROM batch_payroll')).rows;
  for (const b of batches) {
    await p.query(`UPDATE payroll SET batch_payroll_id = $1 WHERE date_start::date >= $2::date - INTERVAL '1 day' AND date_start::date <= $2::date + INTERVAL '1 day' AND date_end::date >= $3::date - INTERVAL '1 day' AND date_end::date <= $3::date + INTERVAL '1 day'`, [b.id, b.pay_period_start, b.pay_period_end]);
  }
  const r = await p.query('SELECT count(*) total, count(batch_payroll_id) linked FROM payroll');
  console.log(JSON.stringify(r.rows));
  process.exit(0);
})();
