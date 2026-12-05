const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query("SELECT count(*) FROM batch_payroll_items WHERE batch_payroll_id = '42'")
.then(r=>{console.log(JSON.stringify(r.rows));process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
