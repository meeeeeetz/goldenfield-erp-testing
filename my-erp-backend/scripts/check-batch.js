const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query("SELECT batch_payroll_id, batch_reference, pay_period_start, pay_period_end, payroll_count FROM batch_payroll ORDER BY batch_payroll_id DESC LIMIT 5")
.then(r=>{console.log(JSON.stringify(r.rows));process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
