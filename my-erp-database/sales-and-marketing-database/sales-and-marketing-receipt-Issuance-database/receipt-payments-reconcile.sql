ALTER TABLE receipt_payments
ADD COLUMN IF NOT EXISTS reconcile_status VARCHAR(20) NOT NULL DEFAULT 'Unreconciled';
