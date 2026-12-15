const PDFDocument = require('pdfkit');

class ReceiptIssueController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    isTrayProduct(productName) {
        const name = (productName || '').toLowerCase();
        return name.includes('tray (new)') || name.includes('tray (old)') || name.includes('tray (free)');
    }

    async saveEggTraySoldFromReceipts(receipts) {
        if (!receipts || receipts.length === 0) return;

        const trayItems = receipts.filter(r => this.isTrayProduct(r.product));
        if (trayItems.length === 0) return;

        const grouped = new Map();
        trayItems.forEach(item => {
            const key = item.si_number;
            if (!grouped.has(key)) {
                grouped.set(key, {
                    si_number: item.si_number,
                    date: item.date,
                    customer: item.customer,
                    pcs: 0,
                    amount: 0
                });
            }
            const group = grouped.get(key);
            group.pcs += parseFloat(item.qty) || 0;
            group.amount += parseFloat(item.total) || 0;
        });

        for (const [si_number, data] of grouped) {
            const price = data.pcs > 0 ? data.amount / data.pcs : 0;
            const seqResult = await this.db.query("SELECT nextval('egg_tray_sold_seq') as num");
            const num = seqResult.rows[0].num;
            const sold_id = 'EgTrSoID-' + num;

            await this.db.query(`
                INSERT INTO egg_tray_sold (sold_id, date, invoice_number, customer, pcs, price, amount)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [sold_id, data.date, data.si_number, data.customer, data.pcs, price, data.amount]);
        }
    }

    async createReceiptIssue(receiptData) {
        const { si_number, date, customer, qty, product, total, created_by } = receiptData;
        const query = `
            INSERT INTO receipt_issues 
            (si_number, date, customer, qty, product, total) 
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (si_number, date, customer, product) DO NOTHING
            RETURNING *
        `;
        const result = await this.db.query(query, [
            si_number,
            date,
            customer,
            qty,
            product,
            total
        ]);
        
        await this.upsertSummary(si_number, date, customer, total, 'Pending', true, created_by);
        await this.saveEggTraySoldFromReceipts([{ si_number, date, customer, qty, product, total }]);
        
        return result.rows[0];
    }

    async createReceiptIssuesBatch(receipts, created_by) {
        if (!receipts || receipts.length === 0) return [];

        const uniqueReceipts = [];
        const seenKeys = new Set();
        receipts.forEach((receipt) => {
            const key = `${receipt.si_number}|${receipt.date}|${receipt.customer}|${receipt.product}`;
            if (!seenKeys.has(key)) {
                seenKeys.add(key);
                uniqueReceipts.push(receipt);
            }
        });

        const values = [];
        const params = [];
        let paramCount = 0;

        uniqueReceipts.forEach((receipt) => {
            paramCount++;
            params.push(receipt.si_number);
            paramCount++;
            params.push(receipt.date);
            paramCount++;
            params.push(receipt.customer);
            paramCount++;
            params.push(receipt.qty);
            paramCount++;
            params.push(receipt.product);
            paramCount++;
            params.push(receipt.total);
            values.push(`($${paramCount - 5}, $${paramCount - 4}, $${paramCount - 3}, $${paramCount - 2}, $${paramCount - 1}, $${paramCount})`);
        });

        const insertQuery = `
            INSERT INTO receipt_issues
            (si_number, date, customer, qty, product, total)
            VALUES ${values.join(', ')}
            ON CONFLICT (si_number, date, customer, product) DO NOTHING
            RETURNING *
        `;
        const result = await this.db.query(insertQuery, params);

        const summaryUpdates = new Map();
        uniqueReceipts.forEach(receipt => {
            if (!summaryUpdates.has(receipt.si_number)) {
                summaryUpdates.set(receipt.si_number, {
                    date: receipt.date,
                    customer: receipt.customer,
                    total: 0,
                    status: 'Pending',
                    posted: true
                });
            }
            summaryUpdates.get(receipt.si_number).total += parseFloat(receipt.total);
        });

        for (const [si_number, data] of summaryUpdates) {
            await this.upsertSummary(si_number, data.date, data.customer, data.total, data.status, data.posted, created_by);
        }

        await this.saveEggTraySoldFromReceipts(uniqueReceipts);

        return result.rows;
    }

    async getAllReceiptIssues() {
        const query = 'SELECT * FROM receipt_issues ORDER BY created_at DESC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getReceiptIssuesBySiNumber(siNumber) {
        const query = 'SELECT * FROM receipt_issues WHERE si_number = $1 ORDER BY id ASC';
        const result = await this.db.query(query, [siNumber]);
        return result.rows;
    }

    async getAggregatedReceipts() {
        const query = `
            SELECT
                ri.si_number,
                ri.date,
                ri.customer,
                COALESCE(SUM(ri.total), 0) as grand_total,
                COALESCE(MAX(pay_agg.already_paid), 0) as already_paid,
                GREATEST(COALESCE(SUM(ri.total), 0) - COALESCE(MAX(pay_agg.already_paid), 0), 0) as remaining_balance,
                COALESCE(MAX(ris.status), 'Pending') as status,
                COALESCE(BOOL_OR(ris.posted), true) as posted,
                MIN(ri.created_at) as created_at,
                MAX(ris.created_by) as created_by,
                MAX(u.first_name || ' ' || u.last_name) as created_by_name
            FROM receipt_issues ri
            LEFT JOIN receipt_issue_summaries ris ON ri.si_number = ris.si_number
            LEFT JOIN (
                SELECT receipt_si_number, SUM(allocated_amount) AS already_paid
                FROM receipt_payment_allocations
                GROUP BY receipt_si_number
            ) pay_agg ON pay_agg.receipt_si_number = ri.si_number
            LEFT JOIN users u ON ris.created_by::text = u.id::text
            GROUP BY ri.si_number, ri.date, ri.customer
            ORDER BY ri.si_number
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getNextSINumber() {
        const query = "SELECT MAX(CAST(SUBSTRING(si_number FROM 5) AS INTEGER)) as max_si FROM receipt_issue_summaries";
        const result = await this.db.query(query);
        const maxSi = result.rows[0]?.max_si || 0;
        const nextSi = maxSi + 1;
        return `SI# ${String(nextSi).padStart(6, '0')}`;
    }

    async getPendingReceivables() {
        const query = `
            WITH receipt_totals AS (
                SELECT sub.customer, SUM(GREATEST(sub.actual_total - COALESCE(pay_agg.already_paid, 0), 0)) as remaining
                FROM (
                    SELECT si_number, date, customer, SUM(total) as actual_total
                    FROM receipt_issues
                    GROUP BY si_number, date, customer
                ) sub
                JOIN receipt_issue_summaries ris ON sub.si_number = ris.si_number
                LEFT JOIN (
                    SELECT receipt_si_number, SUM(allocated_amount) AS already_paid
                    FROM receipt_payment_allocations
                    GROUP BY receipt_si_number
                ) pay_agg ON pay_agg.receipt_si_number = sub.si_number
                WHERE ris.status IN ('Pending', 'Partial')
                GROUP BY sub.customer
            ),
            credit_totals AS (
                SELECT customer, SUM(unapplied_amount) as credit
                FROM receipt_payments
                WHERE customer IS NOT NULL AND unapplied_amount > 0
                GROUP BY customer
            )
            SELECT COALESCE(r.customer, c.customer) as customer,
                   COALESCE(r.remaining, 0) - COALESCE(c.credit, 0) as receivables
            FROM receipt_totals r
            FULL OUTER JOIN credit_totals c ON c.customer = r.customer
            ORDER BY customer
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async payReceipts(receiptsInput, paymentsInput, createdBy = null) {
        const fail = (message, statusCode) => {
            const err = new Error(message);
            err.statusCode = statusCode;
            return err;
        };
        const round2 = (n) => Math.round((parseFloat(n) || 0) * 100) / 100;

        if (!Array.isArray(receiptsInput) || receiptsInput.length === 0) {
            throw fail('Select at least one receipt to pay', 400);
        }
        if (!Array.isArray(paymentsInput)) {
            throw fail('Payments must be an array', 400);
        }

        const siNumbers = [];
        const seenSi = new Set();
        receiptsInput.forEach(item => {
            const siNumber = typeof item === 'string' ? item : (item && item.si_number);
            if (siNumber && !seenSi.has(String(siNumber))) {
                seenSi.add(String(siNumber));
                siNumbers.push(String(siNumber));
            }
        });
        if (siNumbers.length === 0) {
            throw fail('Select at least one receipt to pay', 400);
        }

        const payments = paymentsInput.map((row, idx) => {
            const paymentDate = row && row.payment_date ? String(row.payment_date).trim() : '';
            const amount = round2(row && row.amount);
            const recipientAccount = row && row.recipient_account ? String(row.recipient_account).trim() : '';
            if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) || isNaN(new Date(`${paymentDate}T00:00:00Z`).getTime())) {
                throw fail(`Payment row ${idx + 1}: valid payment date is required`, 400);
            }
            if (!isFinite(amount) || amount <= 0) {
                throw fail(`Payment row ${idx + 1}: amount must be greater than 0`, 400);
            }
            if (!recipientAccount) {
                throw fail(`Payment row ${idx + 1}: recipient account is required`, 400);
            }
            return { payment_date: paymentDate, amount, recipient_account: recipientAccount };
        });

        const loanPayments = payments.filter(p => p.recipient_account.startsWith('LOAN:'));
        if (loanPayments.length > 0 && payments.length !== 1) {
            throw fail('Loan account payment must be the only payment row', 400);
        }

        const client = await this.db.connect();
        try {
            await client.query('BEGIN');

            const locked = await client.query(
                `SELECT si_number, date, customer, grand_total, status
                 FROM receipt_issue_summaries
                 WHERE si_number = ANY($1)
                 FOR UPDATE`,
                [siNumbers]
            );
            if (locked.rows.length !== siNumbers.length) {
                const found = new Set(locked.rows.map(r => String(r.si_number)));
                const missing = siNumbers.filter(si => !found.has(si));
                throw fail(`Receipt not found: ${missing.join(', ')}`, 404);
            }
            locked.rows.sort((a, b) => {
                const byDate = new Date(a.date) - new Date(b.date);
                return byDate !== 0 ? byDate : String(a.si_number).localeCompare(String(b.si_number));
            });
            locked.rows.forEach(r => {
                if (r.status !== 'Pending' && r.status !== 'Partial') {
                    throw fail(`Receipt ${r.si_number} is ${r.status} and cannot be paid`, 409);
                }
            });

            const batchCustomers = [...new Set(locked.rows.map(r => String(r.customer || '').trim()))];
            if (batchCustomers.length !== 1) {
                throw fail('One customer per payment batch: selected receipts must all belong to the same customer', 400);
            }
            const batchCustomer = batchCustomers[0];

            const creditRes = await client.query(
                `SELECT id, payment_date, amount, recipient_account, unapplied_amount
                 FROM receipt_payments
                 WHERE customer = $1 AND unapplied_amount > 0
                 ORDER BY payment_date ASC, id ASC
                 FOR UPDATE`,
                [batchCustomer]
            );
            const creditRows = creditRes.rows.map(r => ({ ...r, unapplied_amount: round2(r.unapplied_amount) }));
            const creditTotalAvailable = round2(creditRows.reduce((sum, r) => sum + r.unapplied_amount, 0));
            if (payments.length === 0 && creditTotalAvailable <= 0) {
                throw fail('Add at least one payment row or unapplied credit for this customer', 400);
            }

            let loanPaymentRow = null;
            let loanAccountId = null;
            if (loanPayments.length > 0) {
                loanPaymentRow = payments[0];
                loanAccountId = loanPaymentRow.recipient_account.slice('LOAN:'.length);
                const loanRes = await client.query(
                    `SELECT loan_account_id, status
                     FROM loan_accounts
                     WHERE loan_account_id = $1
                     FOR UPDATE`,
                    [loanAccountId]
                );
                if (loanRes.rows.length === 0) {
                    throw fail(`Loan account not found: ${loanAccountId}`, 400);
                }
                if (loanRes.rows[0].status !== 'Active') {
                    throw fail(`Loan account ${loanAccountId} is ${loanRes.rows[0].status} and cannot be used`, 400);
                }
            }

            const candidateRes = await client.query(
                `SELECT si_number, date, customer, grand_total, status
                 FROM receipt_issue_summaries
                 WHERE TRIM(customer) = $1
                   AND status IN ('Pending', 'Partial')
                   AND posted = TRUE
                   AND grand_total > 0
                   AND si_number <> ALL($2)
                 ORDER BY date ASC, si_number ASC
                 FOR UPDATE`,
                [batchCustomer, siNumbers]
            );

            const allSiNumbers = [...siNumbers, ...candidateRes.rows.map(r => String(r.si_number))];

            const allocRes = await client.query(
                `SELECT receipt_si_number, COALESCE(SUM(allocated_amount), 0) AS already_paid
                 FROM receipt_payment_allocations
                 WHERE receipt_si_number = ANY($1)
                 GROUP BY receipt_si_number`,
                [allSiNumbers]
            );
            const alreadyPaidMap = {};
            allocRes.rows.forEach(r => { alreadyPaidMap[r.receipt_si_number] = round2(r.already_paid); });

            const buildReceiptInfo = (r) => {
                const grandTotal = round2(r.grand_total);
                const alreadyPaid = alreadyPaidMap[r.si_number] || 0;
                const remainingBalance = Math.max(round2(grandTotal - alreadyPaid), 0);
                return {
                    si_number: r.si_number,
                    date: r.date,
                    customer: r.customer,
                    grand_total: grandTotal,
                    status: r.status,
                    already_paid: alreadyPaid,
                    remaining_balance: remainingBalance,
                    allocated_new: 0,
                    allocated_credit: 0,
                    new_allocated_remaining: remainingBalance
                };
            };

            const receiptsInfo = locked.rows.map(buildReceiptInfo);
            const sweepCandidates = candidateRes.rows.map(buildReceiptInfo);

            const totalRemaining = round2(receiptsInfo.reduce((sum, r) => sum + r.remaining_balance, 0));
            const totalPayments = round2(payments.reduce((sum, p) => sum + p.amount, 0));

            const paymentRows = [];
            for (const p of payments) {
                const inserted = await client.query(
                    `INSERT INTO receipt_payments (payment_date, amount, recipient_account, customer, discrepancy_amount)
                     VALUES ($1, $2, $3, $4, 0)
                     RETURNING id`,
                    [p.payment_date, p.amount, p.recipient_account, batchCustomer]
                );
                paymentRows.push({ ...p, id: inserted.rows[0].id, remaining: p.amount });
            }

            const creditsAppliedMap = {};
            let creditUsedTotal = 0;

            const allocateFromNewPayments = async (list) => {
                let payIdx = 0;
                for (const receipt of list) {
                    let needed = receipt.new_allocated_remaining;
                    while (needed > 0) {
                        while (payIdx < paymentRows.length && paymentRows[payIdx].remaining <= 0) payIdx++;
                        if (payIdx >= paymentRows.length) break;
                        const pay = paymentRows[payIdx];
                        const allocated = round2(Math.min(pay.remaining, needed));
                        await client.query(
                            `INSERT INTO receipt_payment_allocations (payment_id, receipt_si_number, allocated_amount)
                             VALUES ($1, $2, $3)`,
                            [pay.id, receipt.si_number, allocated]
                        );
                        pay.remaining = round2(pay.remaining - allocated);
                        needed = round2(needed - allocated);
                        receipt.allocated_new = round2(receipt.allocated_new + allocated);
                        if (pay.remaining <= 0) payIdx++;
                    }
                    receipt.new_allocated_remaining = needed;
                }
            };

            const allocateFromCredit = async (list) => {
                let creditIdx = 0;
                for (const receipt of list) {
                    let needed = receipt.new_allocated_remaining;
                    while (needed > 0) {
                        while (creditIdx < creditRows.length && creditRows[creditIdx].unapplied_amount <= 0) creditIdx++;
                        if (creditIdx >= creditRows.length) break;
                        const credit = creditRows[creditIdx];
                        const allocated = round2(Math.min(credit.unapplied_amount, needed));
                        await client.query(
                            `INSERT INTO receipt_payment_allocations (payment_id, receipt_si_number, allocated_amount)
                             VALUES ($1, $2, $3)`,
                            [credit.id, receipt.si_number, allocated]
                        );
                        credit.unapplied_amount = round2(credit.unapplied_amount - allocated);
                        await client.query(
                            'UPDATE receipt_payments SET unapplied_amount = $1 WHERE id = $2',
                            [credit.unapplied_amount, credit.id]
                        );
                        if (!creditsAppliedMap[credit.id]) {
                            creditsAppliedMap[credit.id] = {
                                payment_id: credit.id,
                                payment_date: credit.payment_date,
                                recipient_account: credit.recipient_account,
                                customer: batchCustomer,
                                amount: 0
                            };
                        }
                        creditsAppliedMap[credit.id].amount = round2(creditsAppliedMap[credit.id].amount + allocated);
                        creditUsedTotal = round2(creditUsedTotal + allocated);
                        needed = round2(needed - allocated);
                        receipt.allocated_credit = round2(receipt.allocated_credit + allocated);
                        if (credit.unapplied_amount <= 0) creditIdx++;
                    }
                    receipt.new_allocated_remaining = needed;
                }
            };

            await allocateFromNewPayments(receiptsInfo);
            await allocateFromCredit(receiptsInfo);

            const sweepCandidatesWithBalance = sweepCandidates.filter(r => r.remaining_balance > 0);
            const totalSweptRemaining = round2(sweepCandidatesWithBalance.reduce((sum, r) => sum + r.remaining_balance, 0));

            await allocateFromNewPayments(sweepCandidatesWithBalance);
            await allocateFromCredit(sweepCandidatesWithBalance);

            const sweptTouched = sweepCandidatesWithBalance.filter(r => round2(r.allocated_new + r.allocated_credit) > 0);
            const sweptFromPayments = round2(sweptTouched.reduce((sum, r) => sum + r.allocated_new, 0));
            const sweptFromUnapplied = round2(sweptTouched.reduce((sum, r) => sum + r.allocated_credit, 0));
            const sweptAmount = round2(sweptFromPayments + sweptFromUnapplied);

            const discrepancyAmount = round2(totalPayments + creditUsedTotal - totalRemaining - sweptAmount);

            const buildUpdatedReceipt = async (receipt) => {
                const allocatedNow = round2(receipt.allocated_new + receipt.allocated_credit);
                const totalPaid = round2(receipt.already_paid + allocatedNow);
                let newStatus = receipt.status;
                if (allocatedNow > 0) {
                    if (totalPaid >= receipt.grand_total) newStatus = 'Paid';
                    else if (totalPaid > 0) newStatus = 'Partial';
                    await client.query(
                        'UPDATE receipt_issue_summaries SET status = $1 WHERE si_number = $2',
                        [newStatus, receipt.si_number]
                    );
                }
                return {
                    si_number: receipt.si_number,
                    customer: receipt.customer,
                    grand_total: receipt.grand_total,
                    already_paid: totalPaid,
                    remaining_balance: Math.max(round2(receipt.grand_total - totalPaid), 0),
                    status: newStatus,
                    allocated_amount: allocatedNow,
                    allocated_from_payments: receipt.allocated_new,
                    allocated_from_unapplied: receipt.allocated_credit
                };
            };

            const updatedReceipts = [];
            for (const receipt of receiptsInfo) {
                updatedReceipts.push(await buildUpdatedReceipt(receipt));
            }

            const sweptReceipts = [];
            for (const receipt of sweptTouched) {
                sweptReceipts.push(await buildUpdatedReceipt(receipt));
            }

            let loanTransactionCreated = null;
            if (loanPaymentRow) {
                await client.query('SELECT pg_advisory_xact_lock(918273645)');
                const loanSourceReceipts = [
                    ...receiptsInfo,
                    ...sweptTouched.filter(r => r.allocated_new > 0)
                ].sort((a, b) => {
                    const byDate = new Date(a.date) - new Date(b.date);
                    return byDate !== 0 ? byDate : String(a.si_number).localeCompare(String(b.si_number));
                });
                const sourceId = loanSourceReceipts.map(r => r.si_number).join(', ');
                if (sourceId.length > 500) {
                    throw fail('Source ID exceeds maximum length for loan transaction', 400);
                }
                const nextIdRes = await client.query(
                    `SELECT MAX(CAST(SUBSTRING(loan_transaction_id FROM '\\d+') AS INTEGER)) as max_num
                     FROM loan_transactions
                     WHERE loan_transaction_id LIKE 'LoApID%'`
                );
                const nextNum = (parseInt(nextIdRes.rows[0]?.max_num) || 0) + 1;
                const loanTransactionId = `LoApID${nextNum}`;
                const insertedLoan = await client.query(
                    `INSERT INTO loan_transactions
                     (loan_transaction_id, source_id, date, loan_account_id, borrow_amount, payment_interest_amount, payment_principal_amount, source_account, check_number, created_by)
                     VALUES ($1, $2, $3, $4, 0, 0, $5, NULL, NULL, $6)
                     RETURNING loan_transaction_id`,
                    [loanTransactionId, sourceId, loanPaymentRow.payment_date, loanAccountId, loanPaymentRow.amount, createdBy || null]
                );
                const balRes = await client.query(
                    `SELECT COALESCE(SUM(borrow_amount), 0) - COALESCE(SUM(payment_principal_amount), 0) AS balance
                     FROM loan_transactions
                     WHERE loan_account_id = $1`,
                    [loanAccountId]
                );
                loanTransactionCreated = {
                    loan_transaction_id: insertedLoan.rows[0].loan_transaction_id,
                    loan_account_id: loanAccountId,
                    source_id: sourceId,
                    date: loanPaymentRow.payment_date,
                    payment_principal_amount: round2(loanPaymentRow.amount),
                    remaining_balance_after: round2(balRes.rows[0].balance)
                };
            }

            const totalUnapplied = round2(paymentRows.reduce((sum, p) => sum + p.remaining, 0));
            const lastPayment = paymentRows.length ? paymentRows[paymentRows.length - 1] : null;
            if (lastPayment) {
                await client.query(
                    'UPDATE receipt_payments SET unapplied_amount = $1, discrepancy_amount = $2 WHERE id = $3',
                    [totalUnapplied, discrepancyAmount, lastPayment.id]
                );
            }

            await client.query('COMMIT');

            return {
                customer: batchCustomer,
                payments: paymentRows.map(p => ({
                    id: p.id,
                    payment_date: p.payment_date,
                    amount: p.amount,
                    recipient_account: p.recipient_account,
                    allocated_amount: round2(p.amount - p.remaining),
                    unapplied_amount: lastPayment && p.id === lastPayment.id ? totalUnapplied : 0,
                    discrepancy_amount: lastPayment && p.id === lastPayment.id ? discrepancyAmount : 0
                })),
                receipts: updatedReceipts,
                swept_receipts: sweptReceipts,
                swept_amount: sweptAmount,
                swept_from_payments: sweptFromPayments,
                swept_from_unapplied: sweptFromUnapplied,
                total_swept_remaining: totalSweptRemaining,
                loan_transactions_created: loanTransactionCreated ? [loanTransactionCreated] : [],
                credits_applied: Object.values(creditsAppliedMap),
                unapplied_credit_used: creditUsedTotal,
                unapplied_credit_available: creditTotalAvailable,
                total_remaining: totalRemaining,
                total_payments: totalPayments,
                discrepancy_amount: discrepancyAmount,
                unapplied_amount: totalUnapplied
            };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async getUnappliedPayments(customer) {
        if (!customer || !String(customer).trim()) {
            const err = new Error('Customer is required');
            err.statusCode = 400;
            throw err;
        }
        const query = `
            SELECT id, payment_date, amount, recipient_account, unapplied_amount, customer
            FROM receipt_payments
            WHERE customer = $1 AND unapplied_amount > 0
            ORDER BY payment_date ASC, id ASC
        `;
        const result = await this.db.query(query, [String(customer).trim()]);
        return result.rows;
    }

    async getReceiptPayments() {
        const query = `
            SELECT id, payment_date, customer, amount, recipient_account, unapplied_amount, discrepancy_amount, reconcile_status
            FROM receipt_payments
            ORDER BY payment_date DESC, id DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getReceiptPaymentAllocations() {
        const query = `
            SELECT payment_id, receipt_si_number, allocated_amount
            FROM receipt_payment_allocations
            ORDER BY id DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async voidReceipt(siNumber) {
        const query = 'UPDATE receipt_issue_summaries SET status = $1, posted = FALSE WHERE si_number = $2';
        const result = await this.db.query(query, ['Voided', siNumber]);
        return result.rowCount > 0;
    }

    async getMonthlySales() {
        const query = `
            SELECT COALESCE(SUM(actual_total), 0) as total_sales
            FROM (
                SELECT si_number, SUM(total) as actual_total, MAX(date) as date
                FROM receipt_issues
                GROUP BY si_number
            ) sub
            JOIN receipt_issue_summaries ris ON sub.si_number = ris.si_number
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND EXTRACT(YEAR FROM sub.date) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND EXTRACT(MONTH FROM sub.date) = EXTRACT(MONTH FROM CURRENT_DATE)
        `;
        const result = await this.db.query(query);
        return result.rows[0];
    }

    async getLastMonthSales() {
        const query = `
            SELECT COALESCE(SUM(actual_total), 0) as total_sales
            FROM (
                SELECT si_number, SUM(total) as actual_total, MAX(date) as date
                FROM receipt_issues
                GROUP BY si_number
            ) sub
            JOIN receipt_issue_summaries ris ON sub.si_number = ris.si_number
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND sub.date >= DATE_TRUNC('MONTH', CURRENT_DATE - INTERVAL '1 MONTH')
              AND sub.date < DATE_TRUNC('MONTH', CURRENT_DATE)
        `;
        const result = await this.db.query(query);
        return result.rows[0];
    }

    async getSalesComparison() {
        const [currentMonth, lastMonth] = await Promise.all([
            this.getMonthlySales(),
            this.getLastMonthSales()
        ]);

        const current = parseFloat(currentMonth.total_sales) || 0;
        const last = parseFloat(lastMonth.total_sales) || 0;
        let percentageDiff = 0;
        let trend = 'neutral';

        if (last > 0) {
            percentageDiff = ((current - last) / last * 100);
            trend = percentageDiff >= 0 ? 'up' : 'down';
        } else if (current > 0) {
            percentageDiff = 100;
            trend = 'up';
        }

        return {
            current_month_sales: current,
            last_month_sales: last,
            percentage_difference: Math.abs(percentageDiff).toFixed(1),
            trend: trend
        };
    }

    async getMonthlyEggsSold() {
        const query = `
            SELECT COALESCE(SUM(ri.qty * pl.no_of_eggs), 0) as total_eggs
            FROM receipt_issues ri
            JOIN receipt_issue_summaries ris ON ri.si_number = ris.si_number
            LEFT JOIN product_list pl
                ON pl.product = TRIM(ri.product)
                OR pl.product = TRIM(SPLIT_PART(ri.product, ' - ', 1))
                OR TRIM(ri.product) LIKE pl.product || '%'
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND pl.no_of_eggs > 0
              AND EXTRACT(YEAR FROM ri.date) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND EXTRACT(MONTH FROM ri.date) = EXTRACT(MONTH FROM CURRENT_DATE)
        `;
        const result = await this.db.query(query);
        return result.rows[0];
    }

    async getLastMonthEggsSold() {
        const query = `
            SELECT COALESCE(SUM(ri.qty * pl.no_of_eggs), 0) as total_eggs
            FROM receipt_issues ri
            JOIN receipt_issue_summaries ris ON ri.si_number = ris.si_number
            LEFT JOIN product_list pl
                ON pl.product = TRIM(ri.product)
                OR pl.product = TRIM(SPLIT_PART(ri.product, ' - ', 1))
                OR TRIM(ri.product) LIKE pl.product || '%'
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND pl.no_of_eggs > 0
              AND ri.date >= DATE_TRUNC('MONTH', CURRENT_DATE - INTERVAL '1 MONTH')
              AND ri.date < DATE_TRUNC('MONTH', CURRENT_DATE)
        `;
        const result = await this.db.query(query);
        return result.rows[0];
    }

    async getEggsComparison() {
        const [currentMonth, lastMonth] = await Promise.all([
            this.getMonthlyEggsSold(),
            this.getLastMonthEggsSold()
        ]);

        const current = parseFloat(currentMonth.total_eggs) || 0;
        const last = parseFloat(lastMonth.total_eggs) || 0;
        let percentageDiff = 0;
        let trend = 'neutral';

        if (last > 0) {
            percentageDiff = ((current - last) / last * 100);
            trend = percentageDiff >= 0 ? 'up' : 'down';
        } else if (current > 0) {
            percentageDiff = 100;
            trend = 'up';
        }

        return {
            current_month_eggs: current,
            last_month_eggs: last,
            percentage_difference: Math.abs(percentageDiff).toFixed(1),
            trend: trend
        };
    }

    async getMonthlyAverageOrderValue() {
        const query = `
            SELECT COALESCE(AVG(ris.grand_total), 0) as avg_order_value
            FROM receipt_issue_summaries ris
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND EXTRACT(YEAR FROM ris.date) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND EXTRACT(MONTH FROM ris.date) = EXTRACT(MONTH FROM CURRENT_DATE)
        `;
        const result = await this.db.query(query);
        return result.rows[0];
    }

    async getMonthlyActiveCustomers() {
        const query = `
            SELECT COUNT(DISTINCT customer) as active_customers
            FROM receipt_issue_summaries ris
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND EXTRACT(YEAR FROM ris.date) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND EXTRACT(MONTH FROM ris.date) = EXTRACT(MONTH FROM CURRENT_DATE)
        `;
        const result = await this.db.query(query);
        return result.rows[0];
    }

    async getLast6MonthsSalesTrends() {
        const query = `
            WITH months AS (
                SELECT generate_series(
                    DATE_TRUNC('MONTH', CURRENT_DATE - INTERVAL '5 MONTHS'),
                    DATE_TRUNC('MONTH', CURRENT_DATE),
                    INTERVAL '1 MONTH'
                )::date as month_start
            ),
            sales AS (
                SELECT 
                    DATE_TRUNC('MONTH', ris.date)::date as month_start,
                    COALESCE(SUM(ris.grand_total), 0) as grand_total,
                    COALESCE(SUM(ri.qty * pl.no_of_eggs), 0) as eggs_sold
                FROM receipt_issue_summaries ris
                JOIN receipt_issues ri ON ri.si_number = ris.si_number
                LEFT JOIN product_list pl
                    ON pl.product = TRIM(ri.product)
                    OR pl.product = TRIM(SPLIT_PART(ri.product, ' - ', 1))
                    OR TRIM(ri.product) LIKE pl.product || '%'
                WHERE ris.status != 'Voided'
                  AND ris.posted = TRUE
                  AND pl.no_of_eggs > 0
                  AND ris.date >= DATE_TRUNC('MONTH', CURRENT_DATE - INTERVAL '5 MONTHS')
                  AND ris.date < DATE_TRUNC('MONTH', CURRENT_DATE) + INTERVAL '1 MONTH'
                GROUP BY DATE_TRUNC('MONTH', ris.date)
            )
            SELECT 
                to_char(m.month_start, 'YYYY-MM') as month,
                to_char(m.month_start, 'Mon YYYY') as month_label,
                COALESCE(s.grand_total, 0) as grand_total,
                COALESCE(s.eggs_sold, 0) as eggs_sold
            FROM months m
            LEFT JOIN sales s ON m.month_start = s.month_start
            ORDER BY m.month_start
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getTopProductsCurrentMonth() {
        const query = `
            SELECT 
                COALESCE(pl.product, TRIM(ri.product)) as product,
                COALESCE(SUM(ri.total), 0) as amount,
                COALESCE(SUM(ri.qty), 0) as qty
            FROM receipt_issues ri
            JOIN receipt_issue_summaries ris ON ri.si_number = ris.si_number
            LEFT JOIN product_list pl
                ON pl.product = TRIM(ri.product)
                OR pl.product = TRIM(SPLIT_PART(ri.product, ' - ', 1))
                OR TRIM(ri.product) LIKE pl.product || '%'
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND EXTRACT(YEAR FROM ris.date) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND EXTRACT(MONTH FROM ris.date) = EXTRACT(MONTH FROM CURRENT_DATE)
            GROUP BY COALESCE(pl.product, TRIM(ri.product))
            ORDER BY amount DESC
            LIMIT 8
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getTopCustomersCurrentMonth() {
        const query = `
            SELECT 
                ri.customer,
                COALESCE(SUM(ri.total), 0) as accumulated_amount,
                COUNT(DISTINCT ri.si_number) as receipt_count
            FROM receipt_issues ri
            JOIN receipt_issue_summaries ris ON ri.si_number = ris.si_number
            WHERE ris.status != 'Voided'
              AND ris.posted = TRUE
              AND EXTRACT(YEAR FROM ris.date) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND EXTRACT(MONTH FROM ris.date) = EXTRACT(MONTH FROM CURRENT_DATE)
            GROUP BY ri.customer
            ORDER BY accumulated_amount DESC
            LIMIT 5
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getTodayEggsSold() {
        const query = `
            SELECT 
                ri.product,
                ri.qty,
                pl.egg_category,
                pl.no_of_eggs
            FROM receipt_issues ri
            LEFT JOIN receipt_issue_summaries ris ON ri.si_number = ris.si_number
            LEFT JOIN product_list pl 
                ON pl.product = TRIM(ri.product)
                OR pl.product = TRIM(SPLIT_PART(ri.product, ' - ', 1))
                OR TRIM(ri.product) LIKE pl.product || '%'
            WHERE ri.date = CURRENT_DATE
            AND COALESCE(ris.status, 'Pending') IN ('Pending', 'Paid')
        `;
        const result = await this.db.query(query);
        const totals = {};
        const validCategories = ['NW', 'PW', 'XS', 'S', 'M', 'L', 'XL', 'J', 'Broken', 'Dirty', 'Unweighed'];
        result.rows.forEach(row => {
            const category = row.egg_category;
            if (!category || !validCategories.includes(category)) return;
            const productLower = row.product.toLowerCase();
            let multiplier = 1;
            if (row.no_of_eggs && parseFloat(row.no_of_eggs) > 0) {
                multiplier = parseFloat(row.no_of_eggs);
            } else if (productLower.includes('case')) {
                multiplier = 360;
            } else if (productLower.includes('tray')) {
                multiplier = 30;
            }
            totals[category] = (totals[category] || 0) + (parseFloat(row.qty) || 0) * multiplier;
        });
        return totals;
    }

    async getWeeklySchedule() {
        const query = 'SELECT * FROM weekly_schedules ORDER BY day_of_week ASC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async saveWeeklySchedule(dayOfWeek, content) {
        const query = `
            INSERT INTO weekly_schedules (day_of_week, content, updated_at)
            VALUES ($1, $2, CURRENT_TIMESTAMP)
            ON CONFLICT (day_of_week)
            DO UPDATE SET content = $2, updated_at = CURRENT_TIMESTAMP
            RETURNING *
        `;
        const result = await this.db.query(query, [dayOfWeek, content]);
        return result.rows[0];
    }

    async saveWeeklyScheduleBatch(scheduleData) {
        if (!scheduleData || scheduleData.length === 0) return [];
        const values = [];
        const params = [];
        let paramCount = 0;
        
        scheduleData.forEach((item) => {
            paramCount++;
            params.push(item.day_of_week);
            paramCount++;
            params.push(item.content);
            values.push(`($${paramCount - 1}, $${paramCount}, CURRENT_TIMESTAMP)`);
        });
        
        const query = `
            INSERT INTO weekly_schedules (day_of_week, content, updated_at)
            VALUES ${values.join(', ')}
            ON CONFLICT (day_of_week)
            DO UPDATE SET content = EXCLUDED.content, updated_at = CURRENT_TIMESTAMP
            RETURNING *
        `;
        const result = await this.db.query(query, params);
        return result.rows;
    }

    getTemplate() {
        const headers = ['si_number', 'date', 'customer', 'qty', 'product', 'total', 'status', 'posted', 'created_at'];
        const sampleRow = ['SI# 000001', '2026-07-19', 'Customer Name', '10', 'Product Name', '1200.00', 'Pending', 'false', '2026-07-19'];
        const csvContent = headers.join(',') + '\n' + sampleRow.join(',') + '\n';
        return csvContent;
    }

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());
        return result;
    }

    async bulkUploadReceipts(csvText, created_by = null) {
        let text = csvText;
        
        if (text.charCodeAt(0) === 0xFEFF) {
            text = text.slice(1);
        }
        
        const lines = text.trim().split('\n');
        if (lines.length < 2) {
            throw new Error('CSV file is empty or has no data rows');
        }

        const expectedHeaders = ['si_number', 'date', 'customer', 'qty', 'product', 'total', 'status', 'posted', 'created_at'];
        const actualHeaders = this.parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
        
        const headerErrors = [];
        expectedHeaders.forEach((expected, index) => {
            if (actualHeaders[index] !== expected) {
                headerErrors.push(`Column ${index + 1}: expected "${expected}", got "${actualHeaders[index] || 'MISSING'}"`);
            }
        });

        if (headerErrors.length > 0) {
            const errorMsg = 'Invalid CSV headers: ' + headerErrors.join('; ');
            if (actualHeaders[0] && actualHeaders[0].includes('pk')) {
                throw new Error('Invalid file format. Please export as UTF-8 CSV from Excel, not as Excel workbook (.xlsx).');
            }
            throw new Error(errorMsg);
        }

        const values = [];
        const params = [];
        let paramCount = 0;
        const errors = [];

        for (let i = 1; i < lines.length; i++) {
            const cols = this.parseCSVLine(lines[i]);
            if (cols.length !== expectedHeaders.length) {
                errors.push(`Row ${i + 1}: expected ${expectedHeaders.length} columns, got ${cols.length}`);
                continue;
            }

            const [si_number, date, customer, qty, product, total, status, posted, created_at] = cols;
            
            if (!si_number || !date || !customer || !product) {
                errors.push(`Row ${i + 1}: missing required fields (si_number, date, customer, product)`);
                continue;
            }

            if (isNaN(parseInt(qty.replace(/,/g, '')))) {
                errors.push(`Row ${i + 1}: qty must be a number`);
                continue;
            }

            if (isNaN(parseFloat(total.replace(/,/g, '')))) {
                errors.push(`Row ${i + 1}: total must be a number`);
                continue;
            }

            if (status && !['Pending', 'Paid', 'Cancelled'].includes(status)) {
                errors.push(`Row ${i + 1}: status must be Pending, Paid, or Cancelled`);
                continue;
            }

            if (posted && !['true', 'false', 'TRUE', 'FALSE', 'True', 'False', '1', '0'].includes(posted)) {
                errors.push(`Row ${i + 1}: posted must be true or false`);
                continue;
            }

            paramCount++;
            params.push(si_number);
            paramCount++;
            params.push(date);
            paramCount++;
            params.push(customer);
            paramCount++;
            params.push(parseInt(qty.replace(/,/g, '')));
            paramCount++;
            params.push(product);
            paramCount++;
            params.push(parseFloat(total.replace(/,/g, '')));
            paramCount++;
            params.push(created_at || date);
            
            values.push(`($${paramCount - 6}, $${paramCount - 5}, $${paramCount - 4}, $${paramCount - 3}, $${paramCount - 2}, $${paramCount - 1}, $${paramCount})`);
        }

        if (errors.length > 0) {
            throw new Error('Validation errors: ' + errors.join('; '));
        }

        if (values.length === 0) {
            throw new Error('No valid rows to insert');
        }

        const query = `
            INSERT INTO receipt_issues 
            (si_number, date, customer, qty, product, total, created_at)
            VALUES ${values.join(', ')}
            RETURNING *
        `;
        const result = await this.db.query(query, params);
        
        const summaryUpdates = new Map();
        for (let i = 1; i < lines.length; i++) {
            const cols = this.parseCSVLine(lines[i]);
            if (cols.length !== expectedHeaders.length) continue;
            
            const [si_number, date, customer, qty, product, total, status, posted] = cols;
            if (!si_number || !date || !customer || !product) continue;
            
            if (!summaryUpdates.has(si_number)) {
                summaryUpdates.set(si_number, {
                    date: date,
                    customer: customer,
                    total: 0,
                    status: status || 'Pending',
                    posted: posted ? posted.toLowerCase() === 'true' || posted === '1' : true
                });
            }
            summaryUpdates.get(si_number).total += parseFloat(total);
        }
        
        for (const [si_number, data] of summaryUpdates) {
            await this.upsertSummary(si_number, data.date, data.customer, data.total, data.status, data.posted, created_by);
        }

        await this.saveEggTraySoldFromReceipts(receipts.map(r => ({
            si_number: r.si_number,
            date: r.date,
            customer: r.customer,
            qty: r.qty,
            product: r.product,
            total: r.total
        })));
        
        return { inserted: result.rows.length, rows: result.rows };
    }

    async upsertSummary(siNumber, date, customer, totalDelta, status = 'Pending', posted = true, created_by = null) {
        const query = `
            INSERT INTO receipt_issue_summaries (si_number, date, customer, grand_total, status, posted, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (si_number)
            DO UPDATE SET
                grand_total = EXCLUDED.grand_total,
                date = EXCLUDED.date,
                customer = EXCLUDED.customer,
                status = CASE
                    WHEN receipt_issue_summaries.status IN ('Paid', 'Partial') AND EXCLUDED.status = 'Pending'
                    THEN receipt_issue_summaries.status
                    ELSE EXCLUDED.status
                END,
                posted = EXCLUDED.posted,
                created_by = COALESCE(EXCLUDED.created_by, receipt_issue_summaries.created_by)
            RETURNING *
        `;
        await this.db.query(query, [siNumber, date, customer, parseFloat(totalDelta), status, posted, created_by]);
    }

    async generateReceiptPdf(siNumber) {
        const summaryResult = await this.db.query('SELECT * FROM receipt_issue_summaries WHERE si_number = $1', [siNumber]);
        const summary = summaryResult.rows[0];
        if (!summary) {
            throw new Error('Receipt not found');
        }

        const itemsResult = await this.db.query('SELECT * FROM receipt_issues WHERE si_number = $1 ORDER BY id ASC', [siNumber]);
        const items = itemsResult.rows;

        const fmt = (val) => {
            const n = Number(val) || 0;
            return 'P ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        };

        const formatDate = (d) => {
            if (!d) return '-';
            const date = new Date(d);
            if (isNaN(date.getTime())) return '-';
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        };

        const doc = new PDFDocument({ size: 'A4', margin: 0 });
        const chunks = [];
        doc.on('data', chunk => chunks.push(chunk));

        let y = 40;

        doc.fontSize(14).font('Helvetica-Bold').text('Official Receipt', { align: 'center' });
        y += 16;
        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 14;

        doc.fontSize(10).font('Helvetica-Bold');
        doc.text(`${summary.si_number}`, 50, y, { width: 170 });
        doc.text(`Customer: ${summary.customer}`, 220, y, { width: 200 });
        doc.text(`Date: ${formatDate(summary.date)}`, 430, y, { align: 'right', width: 115 });
        y += 18;

        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 8;

        const colX = [40, 140, 370, 460, 555];
        const headers = ['Qty', 'Products', 'Price', 'Amount'];
        doc.font('Helvetica-Bold');
        headers.forEach((h, i) => {
            doc.text(h, colX[i], y, { width: colX[i + 1] - colX[i] - 10, align: 'center' });
        });
        y += 10;
        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 6;

        doc.font('Helvetica');
        items.forEach(item => {
            doc.text(String(item.qty || 0), colX[0], y, { width: colX[1] - colX[0] - 10, align: 'center' });
            doc.text(item.product || '', colX[1], y, { width: colX[2] - colX[1] - 10, align: 'center' });
            doc.text(fmt(item.total / (item.qty || 1)), colX[2], y, { width: colX[3] - colX[2] - 10, align: 'center' });
            doc.text(fmt(item.total), colX[3], y, { width: colX[4] - colX[3] - 10, align: 'center' });
            y += 11;
        });

        y += 6;
        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 10;
        doc.fontSize(12).font('Helvetica-Bold').text(`Grand Total: ${fmt(summary.grand_total)}`, 460, y, { align: 'right', width: 95 });
        y += 20;

        doc.fontSize(9).font('Helvetica').fillColor('#777').text('This is a system-generated receipt.', { align: 'center', width: 515 });

        doc.end();

        return new Promise((resolve, reject) => {
            doc.on('end', () => {
                const buffer = Buffer.concat(chunks);
                const filename = `receipt_${siNumber}.pdf`;
                resolve({ buffer, filename });
            });
            doc.on('error', reject);
        });
    }

    async generateReceiptPreviewPdf(receiptData) {
        const { si_number, date, customer, receipts = [] } = receiptData;
        const items = Array.isArray(receipts) ? receipts : [];

        const fmt = (val) => {
            const n = Number(val) || 0;
            return 'P ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        };

        const formatDate = (d) => {
            if (!d) return '-';
            const date = new Date(d);
            if (isNaN(date.getTime())) return '-';
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        };

        const grandTotal = items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);

        const doc = new PDFDocument({ size: 'A4', margin: 0 });
        const chunks = [];
        doc.on('data', chunk => chunks.push(chunk));

        let y = 40;

        doc.fontSize(14).font('Helvetica-Bold').text('Official Receipt', { align: 'center' });
        y += 16;
        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 14;

        doc.fontSize(10).font('Helvetica-Bold');
        doc.text(`${si_number || ''}`, 50, y, { width: 170 });
        doc.text(`Customer: ${customer || ''}`, 220, y, { width: 200 });
        doc.text(`Date: ${formatDate(date)}`, 430, y, { align: 'right', width: 115 });
        y += 18;

        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 8;

        const colX = [40, 140, 370, 460, 555];
        const headers = ['Qty', 'Products', 'Price', 'Amount'];
        doc.font('Helvetica-Bold');
        headers.forEach((h, i) => {
            doc.text(h, colX[i], y, { width: colX[i + 1] - colX[i] - 10, align: 'center' });
        });
        y += 10;
        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 6;

        doc.font('Helvetica');
        items.forEach(item => {
            doc.text(String(item.qty || 0), colX[0], y, { width: colX[1] - colX[0] - 10, align: 'center' });
            doc.text(item.product || '', colX[1], y, { width: colX[2] - colX[1] - 10, align: 'center' });
            doc.text(fmt(item.total / (item.qty || 1)), colX[2], y, { width: colX[3] - colX[2] - 10, align: 'center' });
            doc.text(fmt(item.total), colX[3], y, { width: colX[4] - colX[3] - 10, align: 'center' });
            y += 11;
        });

        y += 6;
        doc.moveTo(40, y).lineTo(555, y).stroke();
        y += 10;
        doc.fontSize(12).font('Helvetica-Bold').text(`Grand Total: ${fmt(grandTotal)}`, 460, y, { align: 'right', width: 95 });
        y += 20;

        doc.fontSize(9).font('Helvetica').fillColor('#777').text('This is a system-generated receipt.', { align: 'center', width: 515 });

        doc.end();

        return new Promise((resolve, reject) => {
            doc.on('end', () => {
                const buffer = Buffer.concat(chunks);
                const filename = `receipt_${si_number || 'preview'}.pdf`;
                resolve({ buffer, filename });
            });
            doc.on('error', reject);
        });
    }

    async getCustomerList() {
        const receiptCustomers = await this.db.query(`
            SELECT DISTINCT TRIM(customer) AS customer
            FROM receipt_issue_summaries
            WHERE customer IS NOT NULL AND TRIM(customer) <> ''
        `);
        const listCustomers = await this.db.query(`
            SELECT DISTINCT TRIM(company) AS customer
            FROM customer_list
            WHERE company IS NOT NULL AND TRIM(company) <> ''
              AND status = 'Active'
        `);
        const combined = new Set();
        receiptCustomers.rows.forEach(r => combined.add(r.customer));
        listCustomers.rows.forEach(r => combined.add(r.customer));
        return Array.from(combined).sort();
    }

    async getCheckBalance(customer, status) {
        const statusFilter = status && status !== 'all' ? "AND status = $2" : "";
        const params = statusFilter ? [customer, status] : [customer];

        const receiptsRes = await this.db.query(`
            SELECT ris.si_number, ris.date, ris.grand_total, ris.status,
                   COALESCE(SUM(rpa.allocated_amount), 0) AS paid,
                   GREATEST(ris.grand_total - COALESCE(SUM(rpa.allocated_amount), 0), 0) AS remaining
            FROM receipt_issue_summaries ris
            LEFT JOIN receipt_payment_allocations rpa ON ris.si_number = rpa.receipt_si_number
            WHERE TRIM(ris.customer) = $1 ${statusFilter}
            GROUP BY ris.si_number, ris.date, ris.grand_total, ris.status
            ORDER BY ris.date ASC, ris.si_number ASC
        `, params);

        const receipts = receiptsRes.rows.map(r => ({
            si_number: r.si_number,
            date: r.date,
            status: r.status,
            grand_total: parseFloat(r.grand_total),
            paid: parseFloat(r.paid),
            remaining: parseFloat(r.remaining),
            payments: parseFloat(r.paid)
        }));

        const paymentsRes = await this.db.query(`
            SELECT COALESCE(SUM(amount), 0) AS total_payments,
                   COALESCE(SUM(unapplied_amount), 0) AS unapplied_credit
            FROM receipt_payments
            WHERE TRIM(customer) = $1
        `, [customer]);

        const totalPayments = parseFloat(paymentsRes.rows[0].total_payments);
        const unappliedCredit = parseFloat(paymentsRes.rows[0].unapplied_credit);

        const totalReceivables = receipts
            .filter(r => r.status === 'Pending' || r.status === 'Partial')
            .reduce((sum, r) => sum + r.remaining, 0);

        const netBalance = totalReceivables - unappliedCredit;

        return {
            receipts,
            summary: {
                total_receivables: totalReceivables,
                total_payments: totalPayments,
                unapplied_credit: unappliedCredit,
                net_balance: netBalance
            }
        };
    }
}


module.exports = ReceiptIssueController;
