const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
(async()=>{
  await p.query("UPDATE payroll SET batch_payroll_id = NULL WHERE payroll_id = 'Payroll-000000882'");
  await p.query("UPDATE payroll SET batch_payroll_id = 42 WHERE payroll_id = 'Payroll-000000891'");
  const r = await p.query("SELECT count(*) FROM payroll WHERE batch_payroll_id=42");
  console.log('count:', r.rows[0].count);
  process.exit(0);
})();
