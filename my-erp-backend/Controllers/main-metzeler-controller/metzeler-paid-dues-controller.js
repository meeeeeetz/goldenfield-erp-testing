class MetzelerPaidDuesController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getAllPaidDues() {
        const query = `
            SELECT 
                mpd.id,
                mpd.paid_dues_id,
                TO_CHAR(mpd.payment_date, 'YYYY-MM-DD') AS payment_date,
                mpd.amount,
                mpd.bank_source,
                mpd.created_by,
                mpd.created_at,
                mpd.updated_at
            FROM metzeler_paid_dues mpd
            ORDER BY mpd.created_at DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }

    async getPaidDuesById(id) {
        const query = `
            SELECT 
                mpd.id,
                mpd.paid_dues_id,
                TO_CHAR(mpd.payment_date, 'YYYY-MM-DD') AS payment_date,
                mpd.amount,
                mpd.bank_source,
                mpd.created_by,
                mpd.created_at,
                mpd.updated_at
            FROM metzeler_paid_dues mpd
            WHERE mpd.id = $1
        `;
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }

    async getPaidDuesItems(paidDuesId) {
        const query = `
            SELECT 
                mpi.id,
                mpi.dues_id,
                mpi.created_at
            FROM metzeler_paid_dues_items mpi
            WHERE mpi.paid_dues_id = $1
            ORDER BY mpi.created_at ASC
        `;
        const result = await this.db.query(query, [paidDuesId]);
        return result.rows;
    }

    async getNextPaidDuesId() {
        const query = `
            SELECT paid_dues_id FROM metzeler_paid_dues 
            WHERE paid_dues_id LIKE 'PaDuID-%' 
            ORDER BY id DESC LIMIT 1
        `;
        const result = await this.db.query(query);
        if (result.rows.length === 0) {
            return 'PaDuID-1';
        }
        const lastCode = result.rows[0].paid_dues_id;
        const lastNumber = parseInt(lastCode.replace('PaDuID-', ''), 10);
        return `PaDuID-${lastNumber + 1}`;
    }

    async createPaidDues({ payment_date, amount, bank_source, created_by, dues_ids }) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');

            const paidDuesId = await this.getNextPaidDuesId();

            const insertPayment = `
                INSERT INTO metzeler_paid_dues (paid_dues_id, payment_date, amount, bank_source, created_by)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *
            `;
            const paymentResult = await client.query(insertPayment, [
                paidDuesId,
                payment_date,
                amount,
                bank_source,
                created_by || null
            ]);
            const payment = paymentResult.rows[0];

            for (const duesId of dues_ids || []) {
                await client.query(
                    `INSERT INTO metzeler_paid_dues_items (paid_dues_id, dues_id) VALUES ($1, $2)`,
                    [paidDuesId, duesId]
                );
            }

            await client.query('COMMIT');

            const items = await this.getPaidDuesItems(paidDuesId);
            return { ...payment, items };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async deletePaidDues(id) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');

            const payment = await this.getPaidDuesById(id);
            if (!payment) {
                return null;
            }

            await client.query('DELETE FROM metzeler_paid_dues_items WHERE paid_dues_id = $1', [payment.paid_dues_id]);
            await client.query('DELETE FROM metzeler_paid_dues WHERE id = $1 RETURNING *', [id]);

            await client.query('COMMIT');
            return payment;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}

module.exports = MetzelerPaidDuesController;