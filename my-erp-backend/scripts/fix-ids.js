const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
(async()=>{
  await p.query("UPDATE payroll SET batch_payroll_id = 43 WHERE payroll_id = 'Payroll-000000891'");
  await p.query("UPDATE payroll SET batch_payroll_id = 44 WHERE payroll_id = 'Payroll-000000882'");
  console.log('done');
  process.exit(0);
})();
