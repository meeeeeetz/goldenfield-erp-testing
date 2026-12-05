const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query("SELECT payroll_id, employee_id, date_start, date_end, batch_payroll_id FROM payroll WHERE employee_id IN ('GefiEmp-00030','GefiEmp-00038') ORDER BY date_start")
.then(r=>{console.log(JSON.stringify(r.rows));process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
