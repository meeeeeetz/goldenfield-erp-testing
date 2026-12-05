const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
(async()=>{
  await p.query("UPDATE payroll SET batch_payroll_id = NULL WHERE payroll_id = 'Payroll-000000786'"); // Vargas? check
  // find vargas payroll in batch 42
  const r = await p.query("SELECT payroll_id, employee_id FROM payroll WHERE batch_payroll_id=42");
  console.log(JSON.stringify(r.rows));
  process.exit(0);
})();
