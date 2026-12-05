const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query("UPDATE payroll SET batch_payroll_id = NULL WHERE payroll_id = 'Payroll-000000891'")
.then(r=>{console.log('updated:', r.rowCount);process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
