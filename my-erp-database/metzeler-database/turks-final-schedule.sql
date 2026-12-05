CREATE TABLE IF NOT EXISTS turks_final_schedule (
    id SERIAL PRIMARY KEY,
    schedule_date DATE NOT NULL,
    branch_code VARCHAR(50) NOT NULL,
    shift_name VARCHAR(100) NOT NULL,
    employee_id INTEGER NOT NULL,
    employee_code VARCHAR(50),
    employee_name VARCHAR(255),
    department VARCHAR(50),
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(schedule_date, branch_code, shift_name, employee_id)
);

CREATE INDEX IF NOT EXISTS idx_turks_final_schedule_date_branch ON turks_final_schedule(schedule_date, branch_code);
CREATE INDEX IF NOT EXISTS idx_turks_final_schedule_employee ON turks_final_schedule(employee_id);