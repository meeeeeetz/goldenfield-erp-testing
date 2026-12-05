const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
(async()=>{
  await p.query("UPDATE payroll SET batch_payroll_id = 42 WHERE payroll_id = 'Payroll-000000882'");
  await p.query("UPDATE payroll SET batch_payroll_id = 41 WHERE payroll_id = 'Payroll-000000891'");
  console.log('done');
  process.exit(0);
})();
