class BankAccountController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllBankAccounts() {
        const query = 'SELECT * FROM bank_accounts ORDER BY created_at DESC';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getBankAccountById(bankAccountId) {
        const query = 'SELECT * FROM bank_accounts WHERE bank_account_id = $1';
        const result = await this.db.query(query, [bankAccountId]);
        return result.rows[0];
    }

    async getBankAccountByCode(bankCode) {
        const query = 'SELECT * FROM bank_accounts WHERE bank_code = $1';
        const result = await this.db.query(query, [bankCode]);
        return result.rows;
    }

    async addBankAccount(accountData) {
        const { bank_account_id, bank, bank_code, address, bank_account_number, status, starting_bank_cash } = accountData;
        const query = `
            INSERT INTO bank_accounts 
            (bank_account_id, bank, bank_code, address, bank_account_number, status, starting_bank_cash) 
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        const result = await this.db.query(query, [
            bank_account_id,
            bank,
            bank_code,
            address,
            bank_account_number,
            status,
            starting_bank_cash || 0
        ]);
        return result.rows[0];
    }

    async updateBankAccount(bankAccountId, accountData) {
        const { bank, bank_code, address, bank_account_number, status, starting_bank_cash } = accountData;
        const query = `
            UPDATE bank_accounts 
            SET bank = $2, bank_code = $3, address = $4, bank_account_number = $5, status = $6, starting_bank_cash = $7, updated_at = CURRENT_TIMESTAMP
            WHERE bank_account_id = $1
            RETURNING *
        `;
        const result = await this.db.query(query, [
            bankAccountId,
            bank,
            bank_code,
            address,
            bank_account_number,
            status,
            starting_bank_cash
        ]);
        return result.rows[0];
    }

    async deleteBankAccount(bankAccountId) {
        const query = 'DELETE FROM bank_accounts WHERE bank_account_id = $1';
        const result = await this.db.query(query, [bankAccountId]);
        return result;
    }

    async getNextBankAccountId() {
        const query = 'SELECT bank_account_id FROM bank_accounts ORDER BY bank_account_id DESC LIMIT 1';
        const result = await this.db.query(query);
        if (result.rows.length > 0) {
            const lastId = result.rows[0].bank_account_id;
            const match = lastId.match(/BnkAc-(\d+)/);
            if (match) {
                const nextNum = parseInt(match[1]) + 1;
                return 'BnkAc-' + String(nextNum).padStart(3, '0');
            }
        }
        return 'BnkAc-001';
    }

    extractBankCode(recipientAccount) {
        if (!recipientAccount) return null;
        const str = String(recipientAccount).trim();
        if (str.startsWith('LOAN:')) return null;
        const parenIdx = str.indexOf('(');
        if (parenIdx > 0) return str.slice(0, parenIdx).trim();
        return str.split(' ')[0].trim();
    }

    async getAdjustedCash() {
        const accountsRes = await this.db.query('SELECT * FROM bank_accounts ORDER BY bank_code, bank_account_id');
        const accounts = accountsRes.rows;

        if (accounts.length === 0) return [];

        const bankCodes = [...new Set(accounts.map(a => a.bank_code).filter(Boolean))];

        const [
            expensesRes,
            receiptPaymentsRes,
            checkTransactionsRes,
            movementsRes,
            feedsRepaymentRes
        ] = await Promise.all([
            this.db.query(`
                SELECT account_source, COALESCE(SUM(total_amount), 0) as total
                FROM expenses
                WHERE account_source = ANY($1)
                GROUP BY account_source
            `, [bankCodes]),
            this.db.query(`
                SELECT recipient_account, COALESCE(SUM(amount), 0) as total
                FROM receipt_payments
                WHERE recipient_account IS NOT NULL
                GROUP BY recipient_account
            `),
            this.db.query(`
                SELECT bank_code, COALESCE(SUM(amount), 0) as total
                FROM check_database
                WHERE status = 'Cleared' AND bank_code = ANY($1)
                GROUP BY bank_code
            `, [bankCodes]),
            this.db.query(`
                SELECT 
                    source,
                    COALESCE(SUM(amount), 0) as total
                FROM movements
                WHERE (source = ANY($1) OR recipient = ANY($1))
                GROUP BY source
            `, [bankCodes]),
            this.db.query(`
                SELECT bank_source, COALESCE(SUM(amount), 0) as total
                FROM order_feeds_repayment
                WHERE bank_source = ANY($1)
                GROUP BY bank_source
            `, [bankCodes])
        ]);

        const expensesByBank = Object.fromEntries(expensesRes.rows.map(r => [r.account_source, parseFloat(r.total)]));
        const checksByBank = Object.fromEntries(checkTransactionsRes.rows.map(r => [r.bank_code, parseFloat(r.total)]));
        const feedsByBank = Object.fromEntries(feedsRepaymentRes.rows.map(r => [r.bank_source, parseFloat(r.total)]));

        const receiptByBank = {};
        receiptPaymentsRes.rows.forEach(r => {
            const code = this.extractBankCode(r.recipient_account);
            if (code) {
                receiptByBank[code] = (receiptByBank[code] || 0) + parseFloat(r.total);
            }
        });

        const movementsByBank = {};
        movementsRes.rows.forEach(r => {
            const code = r.source;
            if (code) {
                movementsByBank[code] = (movementsByBank[code] || 0) + parseFloat(r.total);
            }
        });

        return accounts.map(acc => {
            const code = acc.bank_code;
            const starting = parseFloat(acc.starting_bank_cash || 0);
            const expenses = expensesByBank[code] || 0;
            const receiptPayments = receiptByBank[code] || 0;
            const checksCleared = checksByBank[code] || 0;
            const movementsNet = movementsByBank[code] || 0;
            const feedsRepayment = feedsByBank[code] || 0;

            const adjusted = starting - expenses + receiptPayments + checksCleared + movementsNet + feedsRepayment;

            return {
                bank_account_id: acc.bank_account_id,
                bank_code: acc.bank_code,
                bank: acc.bank,
                address: acc.address,
                bank_account_number: acc.bank_account_number,
                status: acc.status,
                starting_bank_cash: starting,
                expenses_total: expenses,
                receipt_payments_total: receiptPayments,
                check_cleared_total: checksCleared,
                movements_net_total: movementsNet,
                feeds_repayment_total: feedsRepayment,
                adjusted_cash: adjusted,
                breakdown: {
                    starting: starting,
                    expenses: -expenses,
                    receipt_payments: receiptPayments,
                    checks_cleared: checksCleared,
                    movements_net: movementsNet,
                    feeds_repayment: feedsRepayment
                }
            };
        });
    }
}

module.exports = BankAccountController;
