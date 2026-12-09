-- Drop existing table and sequences if they exist (for clean migration)
DROP TABLE IF EXISTS thirteenth_month_pay CASCADE;
DROP SEQUENCE IF EXISTS thirteenth_month_pay_seq CASCADE;
DROP SEQUENCE IF EXISTS thirteenth_month_batch_seq CASCADE;

-- 13th Month Pay table
CREATE TABLE IF NOT EXISTS thirteenth_month_pay (
    id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(50) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    year INTEGER NOT NULL,
    months_worked INTEGER DEFAULT 12,
    thirteenth_month DECIMAL(12,2) DEFAULT 0,
    bonus DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) GENERATED ALWAYS AS (thirteenth_month + bonus) STORED,
    status VARCHAR(20) DEFAULT 'Draft',
    batch_id VARCHAR(50),
    payment_date DATE,
    approved_by VARCHAR(100),
    approved_at TIMESTAMP,
    remarks TEXT,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sequence for generating 13th month pay IDs
CREATE SEQUENCE IF NOT EXISTS thirteenth_month_pay_seq START 1;

SELECT setval('thirteenth_month_pay_seq', COALESCE(MAX(CAST(REPLACE(id, 'ThrMoPaID-', '') AS INTEGER)), 1), true) FROM thirteenth_month_pay;

-- Function to generate ID in ThrMoPaID-1 format
CREATE OR REPLACE FUNCTION generate_thirteenth_month_pay_id()
RETURNS TEXT AS $$
DECLARE
    next_num INTEGER;
    new_id TEXT;
BEGIN
    SELECT nextval('thirteenth_month_pay_seq') INTO next_num;
    new_id := 'ThrMoPaID-' || next_num::TEXT;
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate id on insert
CREATE OR REPLACE FUNCTION set_thirteenth_month_pay_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.id IS NULL THEN
        NEW.id := generate_thirteenth_month_pay_id();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_thirteenth_month_pay_id
    BEFORE INSERT ON thirteenth_month_pay
    FOR EACH ROW
    EXECUTE FUNCTION set_thirteenth_month_pay_id();

-- Sequence for batch IDs
CREATE SEQUENCE IF NOT EXISTS thirteenth_month_batch_seq START 1;

SELECT setval('thirteenth_month_batch_seq', COALESCE(MAX(CAST(REPLACE(batch_id, 'ThrMoBatch-', '') AS INTEGER)), 1), true) FROM thirteenth_month_pay WHERE batch_id IS NOT NULL;

-- Function to generate batch ID in ThrMoBatch-1 format
CREATE OR REPLACE FUNCTION generate_thirteenth_month_batch_id()
RETURNS TEXT AS $$
DECLARE
    next_num INTEGER;
    new_id TEXT;
BEGIN
    SELECT nextval('thirteenth_month_batch_seq') INTO next_num;
    new_id := 'ThrMoBatch-' || next_num::TEXT;
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Indexes for faster lookups
CREATE INDEX idx_13mp_employee_id ON thirteenth_month_pay(employee_id);
CREATE INDEX idx_13mp_year ON thirteenth_month_pay(year);
CREATE INDEX idx_13mp_status ON thirteenth_month_pay(status);
CREATE INDEX idx_13mp_batch_id ON thirteenth_month_pay(batch_id);
CREATE INDEX idx_13mp_created_by ON thirteenth_month_pay(created_by);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_thirteenth_month_pay_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_thirteenth_month_pay_updated_at
    BEFORE UPDATE ON thirteenth_month_pay
    FOR EACH ROW
    EXECUTE FUNCTION update_thirteenth_month_pay_updated_at();