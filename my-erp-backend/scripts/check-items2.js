const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query("SELECT batch_payroll_id, count(*) as c FROM batch_payroll_items GROUP BY batch_payroll_id ORDER BY batch_payroll_id::int")
.then(r=>{console.log(JSON.stringify(r.rows));process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
