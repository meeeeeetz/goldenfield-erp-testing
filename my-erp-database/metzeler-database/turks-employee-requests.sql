CREATE TABLE IF NOT EXISTS turks_employee_requests (
    id SERIAL PRIMARY KEY,
    branch_code VARCHAR(50) NOT NULL,
    schedule_date DATE NOT NULL,
    pax INTEGER NOT NULL DEFAULT 0,
    employee_id INTEGER NOT NULL,
    employee_code VARCHAR(50) NOT NULL,
    employee_name VARCHAR(255) NOT NULL,
    department VARCHAR(50) NOT NULL,
    request_date DATE NOT NULL,
    created_by VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_turks_employee_requests_branch_date ON turks_employee_requests(branch_code, schedule_date);
CREATE INDEX IF NOT EXISTS idx_turks_employee_requests_employee ON turks_employee_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_turks_employee_requests_request_date ON turks_employee_requests(request_date);