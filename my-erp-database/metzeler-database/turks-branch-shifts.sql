CREATE TABLE IF NOT EXISTS turks_branch_shifts (
    id SERIAL PRIMARY KEY,
    branch_code VARCHAR(50) NOT NULL,
    shift_name VARCHAR(100) NOT NULL,
    time_start TIME NOT NULL,
    time_end TIME NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_by VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_turks_branch_shifts_branch ON turks_branch_shifts(branch_code);