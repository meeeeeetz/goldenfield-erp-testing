CREATE TABLE IF NOT EXISTS metzeler_paid_dues (
    id SERIAL PRIMARY KEY,
    paid_dues_id VARCHAR(50) NOT NULL UNIQUE,
    payment_date DATE NOT NULL,
    amount DECIMAL(14, 2) NOT NULL,
    bank_source VARCHAR(255) NOT NULL,
    created_by VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_metzeler_paid_dues_paid_dues_id ON metzeler_paid_dues(paid_dues_id);
CREATE INDEX IF NOT EXISTS idx_metzeler_paid_dues_payment_date ON metzeler_paid_dues(payment_date);

CREATE TABLE IF NOT EXISTS metzeler_paid_dues_items (
    id SERIAL PRIMARY KEY,
    paid_dues_id VARCHAR(50) NOT NULL REFERENCES metzeler_paid_dues(paid_dues_id) ON DELETE CASCADE,
    dues_id INTEGER NOT NULL REFERENCES metzeler_dues(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_metzeler_paid_dues_items_paid_dues_id ON metzeler_paid_dues_items(paid_dues_id);
CREATE INDEX IF NOT EXISTS idx_metzeler_paid_dues_items_dues_id ON metzeler_paid_dues_items(dues_id);