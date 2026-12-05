const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query("SELECT count(*) FROM payroll WHERE date_start::date BETWEEN '2026-11-20'::date AND '2026-11-22'::date AND date_end::date BETWEEN '2026-11-25'::date AND '2026-11-27'::date")
.then(r=>{console.log(JSON.stringify(r.rows));process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
