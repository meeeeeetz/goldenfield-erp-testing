CREATE TABLE IF NOT EXISTS turks_schedule_templates (
    id SERIAL PRIMARY KEY,
    date_start DATE NOT NULL,
    date_end DATE NOT NULL,
    pax_requirements JSONB NOT NULL,      -- Step 2: [{branch_code, date, pax}, ...]
    employee_requests JSONB NOT NULL,      -- Step 3: [{employee_id, employee_code, employee_name, department, request_date}, ...]
    branch_shifts_snapshot JSONB NOT NULL, -- Shifts at generation time: {branch_code: [{shift_name, time_start, time_end, sort_order}]}
    status VARCHAR(20) DEFAULT 'draft',    -- draft, saved
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(date_start, date_end)
);

CREATE INDEX IF NOT EXISTS idx_turks_schedule_templates_date_range ON turks_schedule_templates(date_start, date_end);
CREATE INDEX IF NOT EXISTS idx_turks_schedule_templates_status ON turks_schedule_templates(status);