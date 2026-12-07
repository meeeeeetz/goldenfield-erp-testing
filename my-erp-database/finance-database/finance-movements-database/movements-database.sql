CREATE TABLE IF NOT EXISTS movements (
    movement_id VARCHAR(50) PRIMARY KEY,
    date DATE,
    source VARCHAR(255),
    recipient VARCHAR(255),
    amount DECIMAL(15, 2) DEFAULT 0,
    remarks TEXT,
    check_details TEXT,
    source_reconcile VARCHAR(20) DEFAULT 'Unreconciled',
    recipient_reconcile VARCHAR(20) DEFAULT 'Unreconciled',
    created_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_movements_movement_id ON movements(movement_id);
CREATE INDEX IF NOT EXISTS idx_movements_date ON movements(date);
CREATE INDEX IF NOT EXISTS idx_movements_source_reconcile ON movements(source_reconcile);
CREATE INDEX IF NOT EXISTS idx_movements_recipient_reconcile ON movements(recipient_reconcile);
