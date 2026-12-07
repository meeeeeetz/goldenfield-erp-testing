const pool = require('../../config/database');

class ExpenseController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllExpenses() {
        const query = `
            SELECT e.*, ba.bank_code, ba.bank_account_number, ba.bank
            FROM expenses e
            LEFT JOIN bank_accounts ba ON e.account_source = ba.bank_code
            ORDER BY e.date DESC, e.created_at DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getExpenseById(id) {
        const query = `
            SELECT e.*, ba.bank_code, ba.bank_account_number, ba.bank
            FROM expenses e
            LEFT JOIN bank_accounts ba ON e.account_source = ba.bank_code
            WHERE e.id = $1
        `;
        const result = await this.db.query(query, [id]);
        return result.rows[0];
    }

    async getExpenseByCode(expenseListId) {
        const query = `
            SELECT e.*, ba.bank_code, ba.bank_account_number, ba.bank
            FROM expenses e
            LEFT JOIN bank_accounts ba ON e.account_source = ba.bank_code
            WHERE e.expense_list_id = $1
        `;
        const result = await this.db.query(query, [expenseListId]);
        return result.rows[0];
    }

    async getExpenseByTrackingId(trackingId) {
        const query = `
            SELECT e.*, ba.bank_code, ba.bank_account_number, ba.bank
            FROM expenses e
            LEFT JOIN bank_accounts ba ON e.account_source = ba.bank_code
            WHERE e.tracking_id = $1
        `;
        const result = await this.db.query(query, [trackingId]);
        return result.rows;
    }

    async addExpense(expenseData) {
        const { expense_list_id, tracking_id, date, accounting_code, expense_type, description, remarks, total_amount, account_source, cleared_date, status, reconcile_status } = expenseData;
        const query = `
            INSERT INTO expenses 
            (expense_list_id, tracking_id, date, accounting_code, expense_type, description, remarks, total_amount, account_source, cleared_date, status, reconcile_status) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;
        const result = await this.db.query(query, [
            expense_list_id,
            tracking_id || null,
            date,
            accounting_code,
            expense_type,
            description,
            remarks,
            total_amount,
            account_source,
            cleared_date,
            status,
            reconcile_status || 'Unreconciled'
        ]);
        return result.rows[0];
    }

    async updateExpense(id, expenseData) {
        const { expense_list_id, tracking_id, date, accounting_code, expense_type, description, remarks, total_amount, account_source, cleared_date, status, reconcile_status } = expenseData;
        
        const updates = [];
        const values = [];
        let counter = 1;

        if (expense_list_id !== undefined) { updates.push(`expense_list_id = $${counter++}`); values.push(expense_list_id); }
        if (tracking_id !== undefined) { updates.push(`tracking_id = $${counter++}`); values.push(tracking_id || null); }
        if (date !== undefined) { updates.push(`date = $${counter++}`); values.push(date); }
        if (accounting_code !== undefined) { updates.push(`accounting_code = $${counter++}`); values.push(accounting_code); }
        if (expense_type !== undefined) { updates.push(`expense_type = $${counter++}`); values.push(expense_type); }
        if (description !== undefined) { updates.push(`description = $${counter++}`); values.push(description); }
        if (remarks !== undefined) { updates.push(`remarks = $${counter++}`); values.push(remarks); }
        if (total_amount !== undefined) { updates.push(`total_amount = $${counter++}`); values.push(total_amount); }
        if (account_source !== undefined) { updates.push(`account_source = $${counter++}`); values.push(account_source || null); }
        if (cleared_date !== undefined) { updates.push(`cleared_date = $${counter++}`); values.push(cleared_date || null); }
        if (status !== undefined) { updates.push(`status = $${counter++}`); values.push(status); }
        if (reconcile_status !== undefined) { updates.push(`reconcile_status = $${counter++}`); values.push(reconcile_status); }

        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        const query = `
            UPDATE expenses 
            SET ${updates.join(', ')}
            WHERE id = $${counter}
            RETURNING *
        `;
        
        const result = await this.db.query(query, values);
        return result.rows[0];
    }

    async deleteExpense(id) {
        const query = 'DELETE FROM expenses WHERE id = $1';
        const result = await this.db.query(query, [id]);
        return result.rowCount > 0;
    }

    async getNextExpenseId() {
        const query = "SELECT MAX(CAST(SUBSTRING(expense_list_id FROM '[0-9]+') AS INTEGER)) as max_num FROM expenses";
        const result = await this.db.query(query);
        const maxNum = result.rows[0]?.max_num || 0;
        return 'ExLiID-' + (maxNum + 1);
    }

    async updateExpenseByTrackingId(trackingId, expenseData) {
        const { date, accounting_code, expense_type, description, remarks, total_amount, account_source, cleared_date, status, reconcile_status } = expenseData;
        
        const updates = [];
        const values = [];
        let counter = 1;

        if (date !== undefined) { updates.push(`date = $${counter++}`); values.push(date); }
        if (accounting_code !== undefined) { updates.push(`accounting_code = $${counter++}`); values.push(accounting_code); }
        if (expense_type !== undefined) { updates.push(`expense_type = $${counter++}`); values.push(expense_type); }
        if (description !== undefined) { updates.push(`description = $${counter++}`); values.push(description); }
        if (remarks !== undefined) { updates.push(`remarks = $${counter++}`); values.push(remarks); }
        if (total_amount !== undefined) { updates.push(`total_amount = $${counter++}`); values.push(total_amount); }
        if (account_source !== undefined) { updates.push(`account_source = $${counter++}`); values.push(account_source || null); }
        if (cleared_date !== undefined) { updates.push(`cleared_date = $${counter++}`); values.push(cleared_date || null); }
        if (status !== undefined) { updates.push(`status = $${counter++}`); values.push(status); }
        if (reconcile_status !== undefined) { updates.push(`reconcile_status = $${counter++}`); values.push(reconcile_status); }

        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(trackingId);

        const query = `
            UPDATE expenses 
            SET ${updates.join(', ')}
            WHERE tracking_id = $${counter}
            RETURNING *
        `;
        
        const result = await this.db.query(query, values);
        return result.rows[0];
    }
    async getUnreconciledByCodes(codes) {
        const query = `
            SELECT e.*, ba.bank_code, ba.bank_account_number, ba.bank
            FROM expenses e
            LEFT JOIN bank_accounts ba ON e.account_source = ba.bank_code
            WHERE e.accounting_code = ANY($1::text[])
              AND COALESCE(e.reconcile_status, 'Unreconciled') = 'Unreconciled'
              AND e.status = 'Cleared'
            ORDER BY e.date DESC, e.created_at DESC
        `;
        const result = await this.db.query(query, [codes]);
        return result.rows;
    }
}

module.exports = ExpenseController;
