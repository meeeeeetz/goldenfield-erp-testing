const {Pool}=require('pg');
require('dotenv').config();
const p=new Pool({connectionString:process.env.DATABASE_URL,ssl:false});
p.query(`SELECT p.payroll_id FROM payroll p WHERE p.date_start::date >= '2026-11-20'::date - INTERVAL '1 day' AND p.date_start::date <= '2026-11-20'::date + INTERVAL '1 day' AND p.date_end::date >= '2026-11-26'::date - INTERVAL '1 day' AND p.date_end::date <= '2026-11-26'::date + INTERVAL '1 day'`)
.then(r=>{console.log('count', r.rows.length); process.exit(0);})
.catch(e=>{console.error(e.message);process.exit(1);});
