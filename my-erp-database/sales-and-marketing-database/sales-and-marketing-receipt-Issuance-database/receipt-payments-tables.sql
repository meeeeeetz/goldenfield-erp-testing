CREATE TABLE IF NOT EXISTS receipt_payments (
    id SERIAL PRIMARY KEY,
    payment_date DATE NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    recipient_account VARCHAR(255) NOT NULL,
    unapplied_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    discrepancy_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS receipt_payment_allocations (
    id SERIAL PRIMARY KEY,
    payment_id INT NOT NULL REFERENCES receipt_payments(id) ON DELETE CASCADE,
    receipt_si_number VARCHAR(50) NOT NULL REFERENCES receipt_issue_summaries(si_number) ON DELETE CASCADE,
    allocated_amount NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_receipt_payments_payment_date ON receipt_payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_receipt_payments_recipient_account ON receipt_payments(recipient_account);
CREATE INDEX IF NOT EXISTS idx_receipt_payment_allocations_payment_id ON receipt_payment_allocations(payment_id);
CREATE INDEX IF NOT EXISTS idx_receipt_payment_allocations_receipt_si_number ON receipt_payment_allocations(receipt_si_number);
