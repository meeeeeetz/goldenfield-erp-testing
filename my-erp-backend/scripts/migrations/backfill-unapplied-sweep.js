const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const pool = require('../../config/database');

const APPLY = process.argv.includes('--apply');
const customerArgIdx = process.argv.indexOf('--customer');
const CUSTOMER_FILTER = customerArgIdx >= 0 ? (process.argv[customerArgIdx + 1] || '') : '';

const round2 = (n) => Math.round((parseFloat(n) || 0) * 100) / 100;
const fmtDate = (v) => {
  if (!v) return '-';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).slice(0, 10);
};
const fmtAmt = (n) => round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function processCustomer(client, customer, apply) {
  const creditRes = await client.query(
    `SELECT id, payment_date, amount, recipient_account, unapplied_amount
     FROM receipt_payments
     WHERE TRIM(customer) = $1 AND unapplied_amount > 0
     ORDER BY payment_date ASC, id ASC${apply ? ' FOR UPDATE' : ''}`,
    [customer]
  );
  const creditRows = creditRes.rows.map(r => ({ ...r, unapplied_amount: round2(r.unapplied_amount) }));
  const creditTotal = round2(creditRows.reduce((s, r) => s + r.unapplied_amount, 0));
  if (creditRows.length === 0) return null;

  const candRes = await client.query(
    `SELECT si_number, date, grand_total, status
     FROM receipt_issue_summaries
     WHERE TRIM(customer) = $1
       AND status IN ('Pending', 'Partial')
       AND posted = TRUE
       AND grand_total > 0
     ORDER BY date ASC, si_number ASC${apply ? ' FOR UPDATE' : ''}`,
    [customer]
  );

  const siNumbers = candRes.rows.map(r => String(r.si_number));
  const alreadyPaidMap = {};
  if (siNumbers.length > 0) {
    const allocRes = await client.query(
      `SELECT receipt_si_number, COALESCE(SUM(allocated_amount), 0) AS already_paid
       FROM receipt_payment_allocations
       WHERE receipt_si_number = ANY($1)
       GROUP BY receipt_si_number`,
      [siNumbers]
    );
    allocRes.rows.forEach(r => { alreadyPaidMap[r.receipt_si_number] = round2(r.already_paid); });
  }

  const plannedAllocations = [];
  const plannedReceipts = [];
  let creditIdx = 0;
  const creditRemaining = new Map(creditRows.map(r => [r.id, r.unapplied_amount]));

  for (const row of candRes.rows) {
    const grandTotal = round2(row.grand_total);
    const alreadyPaid = alreadyPaidMap[row.si_number] || 0;
    let needed = Math.max(round2(grandTotal - alreadyPaid), 0);
    if (needed <= 0) continue;
    const remainingBefore = needed;
    let allocatedNow = 0;
    while (needed > 0) {
      while (creditIdx < creditRows.length && creditRemaining.get(creditRows[creditIdx].id) <= 0) creditIdx++;
      if (creditIdx >= creditRows.length) break;
      const credit = creditRows[creditIdx];
      const available = creditRemaining.get(credit.id);
      const allocated = round2(Math.min(available, needed));
      plannedAllocations.push({ payment_id: credit.id, receipt_si_number: row.si_number, allocated_amount: allocated });
      creditRemaining.set(credit.id, round2(available - allocated));
      allocatedNow = round2(allocatedNow + allocated);
      needed = round2(needed - allocated);
      if (creditRemaining.get(credit.id) <= 0) creditIdx++;
    }
    if (allocatedNow > 0) {
      const totalPaid = round2(alreadyPaid + allocatedNow);
      const newStatus = totalPaid >= grandTotal ? 'Paid' : 'Partial';
      plannedReceipts.push({
        si_number: row.si_number,
        date: row.date,
        grand_total: grandTotal,
        status: row.status,
        remaining_before: remainingBefore,
        allocated: allocatedNow,
        new_status: newStatus
      });
    }
  }

  const plannedTotal = round2(plannedAllocations.reduce((s, a) => s + a.allocated_amount, 0));
  const creditLeft = round2(creditTotal - plannedTotal);

  console.log(`\n=== ${customer} ===`);
  console.log(`Unapplied credit pool: ${fmtAmt(creditTotal)} from payment(s): ${creditRows.map(r => `#${r.id} (${fmtDate(r.payment_date)}, ${fmtAmt(r.unapplied_amount)}, ${r.recipient_account})`).join('; ')}`);
  if (plannedReceipts.length === 0) {
    console.log('No eligible oldest receipts (Pending/Partial, posted, remaining > 0). Nothing to sweep.');
  } else {
    console.log('Planned sweep (oldest first):');
    plannedReceipts.forEach(r => {
      console.log(`  ${r.si_number} ${fmtDate(r.date)} total ${fmtAmt(r.grand_total)} remaining ${fmtAmt(r.remaining_before)} -> allocate ${fmtAmt(r.allocated)} (${r.status} -> ${r.new_status})`);
    });
    console.log(`Total to sweep: ${fmtAmt(plannedTotal)}; credit left after: ${fmtAmt(creditLeft)}`);
  }

  if (apply && plannedAllocations.length > 0) {
    for (const a of plannedAllocations) {
      await client.query(
        'INSERT INTO receipt_payment_allocations (payment_id, receipt_si_number, allocated_amount) VALUES ($1, $2, $3)',
        [a.payment_id, a.receipt_si_number, a.allocated_amount]
      );
    }
    for (const [paymentId, remaining] of creditRemaining.entries()) {
      await client.query(
        'UPDATE receipt_payments SET unapplied_amount = $1 WHERE id = $2',
        [remaining, paymentId]
      );
    }
    for (const r of plannedReceipts) {
      await client.query(
        'UPDATE receipt_issue_summaries SET status = $1 WHERE si_number = $2',
        [r.new_status, r.si_number]
      );
    }
  }

  return { customer, creditTotal, plannedTotal, creditLeft, plannedReceipts };
}

(async () => {
  const client = await pool.connect();
  try {
    const custRes = CUSTOMER_FILTER
      ? await client.query(
          `SELECT DISTINCT TRIM(customer) AS customer FROM receipt_payments
           WHERE TRIM(customer) = $1 AND unapplied_amount > 0 ORDER BY customer`,
          [CUSTOMER_FILTER.trim()]
        )
      : await client.query(
          `SELECT DISTINCT TRIM(customer) AS customer FROM receipt_payments
           WHERE customer IS NOT NULL AND TRIM(customer) <> '' AND unapplied_amount > 0 ORDER BY customer`
        );

    console.log(APPLY
      ? 'APPLY mode: writing allocations and status updates.'
      : 'DRY-RUN mode: no writes. Re-run with --apply to execute.');
    if (CUSTOMER_FILTER) console.log(`Customer filter: ${CUSTOMER_FILTER}`);

    const summaries = [];
    for (const row of custRes.rows) {
      const customer = String(row.customer);
      if (APPLY) await client.query('BEGIN');
      try {
        const summary = await processCustomer(client, customer, APPLY);
        if (APPLY) await client.query('COMMIT');
        if (summary) summaries.push(summary);
      } catch (e) {
        if (APPLY) await client.query('ROLLBACK');
        throw e;
      }
    }

    console.log('\n--- Summary ---');
    if (summaries.length === 0) {
      console.log('No customers with unapplied credit found.');
    } else {
      summaries.forEach(s => {
        console.log(`${s.customer}: credit ${fmtAmt(s.creditTotal)}, ${APPLY ? 'swept' : 'to sweep'} ${fmtAmt(s.plannedTotal)} across ${s.plannedReceipts.length} receipt(s), credit left ${fmtAmt(s.creditLeft)}`);
      });
    }
  } catch (e) {
    console.error('Backfill sweep failed:', e.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
})();
