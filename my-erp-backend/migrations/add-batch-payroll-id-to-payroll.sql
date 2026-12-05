-- Add batch_payroll_id FK to payroll for direct linkage
ALTER TABLE payroll ADD COLUMN IF NOT EXISTS batch_payroll_id INTEGER;

-- Backfill from batch_payroll_items
UPDATE payroll p
SET batch_payroll_id = bpi.batch_payroll_id::integer
FROM batch_payroll_items bpi
WHERE bpi.payroll_id = p.payroll_id
  AND p.batch_payroll_id IS NULL;
