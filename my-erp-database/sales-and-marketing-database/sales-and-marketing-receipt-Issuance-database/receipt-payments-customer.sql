ALTER TABLE receipt_payments
    ADD COLUMN IF NOT EXISTS customer VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_receipt_payments_customer_unapplied
    ON receipt_payments(customer, unapplied_amount);

UPDATE receipt_payments rp
SET customer = sub.customer
FROM (
    SELECT rpa.payment_id, MIN(ris.customer) AS customer
    FROM receipt_payment_allocations rpa
    JOIN receipt_issue_summaries ris ON ris.si_number = rpa.receipt_si_number
    GROUP BY rpa.payment_id
    HAVING COUNT(DISTINCT ris.customer) = 1
) sub
WHERE rp.id = sub.payment_id
  AND rp.customer IS NULL;
