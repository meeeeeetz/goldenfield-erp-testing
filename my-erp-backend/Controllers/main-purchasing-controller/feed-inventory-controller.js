const pool = require('../../config/database');
const { getCreatedBy } = require('../../utils/userAudit');

class FeedInventoryController {
    constructor(dbConnection) {
        this.db = dbConnection;
    }

    async getNextFeedUseId() {
        const result = await this.db.query("SELECT last_value, is_called FROM feuse_id_seq");
        const row = result.rows[0];
        const nextNum = row.is_called ? Number(row.last_value) + 1 : Number(row.last_value);
        return 'FeUseID-' + nextNum;
    }

    async _nextFeUseId(client) {
        const result = await client.query("SELECT nextval('feuse_id_seq') as next_num");
        return 'FeUseID-' + result.rows[0].next_num;
    }

    async addFeedInventoryItem(itemData, user) {
        const { feed_use_id, feuse_id, source_type, building_tracking_receipt, category, unit, quantity, date, driver, feed_time, status } = itemData;
        const createdBy = getCreatedBy(user);

        const numericQuantity = parseFloat(quantity);
        if (isNaN(numericQuantity) || numericQuantity <= 0) {
            throw new Error('Quantity must be greater than 0');
        }

        const signedQuantity = source_type === 'consumption' ? -Math.abs(numericQuantity) : Math.abs(numericQuantity);
        const now = new Date().toISOString();

        const resolvedFeedUseId = feed_use_id || 'FeConID-' + (await this.db.query("SELECT nextval('feed_inventory_feed_use_id_seq') as next_num")).rows[0].next_num;
        const resolvedFeUseId = feuse_id || await this._nextFeUseId(this.db);

        const query = `
            INSERT INTO feed_inventory 
            (feed_use_id, feuse_id, source_type, building_tracking_receipt, category, unit, quantity, date, driver, feed_time, status, created_by, created_at, updated_at) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *
        `;
        const result = await this.db.query(query, [
            resolvedFeedUseId,
            resolvedFeUseId,
            source_type,
            building_tracking_receipt,
            category,
            unit || 'Kilos',
            signedQuantity,
            date || null,
            driver || null,
            feed_time || null,
            status || 'Pending',
            createdBy,
            now,
            now
        ]);
        return result.rows[0];
    }

    async bulkAddFeedInventory(rows, user, startFeUseId) {
        const client = await this.db.connect();
        const createdBy = getCreatedBy(user);
        try {
            await client.query('BEGIN');

            let startFeUseNum = null;
            if (startFeUseId) {
                const match = /^FeUseID-(\d+)$/.exec(String(startFeUseId));
                if (match) startFeUseNum = parseInt(match[1], 10);
            }

            if (startFeUseNum !== null) {
                const seqResult = await client.query("SELECT last_value, is_called FROM feuse_id_seq");
                const seqRow = seqResult.rows[0];
                const currentNext = seqRow.is_called ? Number(seqRow.last_value) + 1 : Number(seqRow.last_value);
                if (startFeUseNum !== currentNext) startFeUseNum = null;
            }

            const results = [];

            for (const row of rows) {
                const nextNumResult = await client.query("SELECT nextval('feed_inventory_feed_use_id_seq') as next_num");
                const feedUseId = 'FeConID-' + nextNumResult.rows[0].next_num;

                let feuseId;
                if (startFeUseNum !== null) {
                    feuseId = 'FeUseID-' + startFeUseNum;
                    startFeUseNum++;
                } else {
                    feuseId = await this._nextFeUseId(client);
                }

                const quantity = parseFloat(row.quantity);
                if (isNaN(quantity) || quantity <= 0) {
                    throw new Error('Quantity must be greater than 0 for all rows');
                }

                const signedQuantity = row.source_type === 'consumption' ? -Math.abs(quantity) : Math.abs(quantity);

                const result = await client.query(
                    `INSERT INTO feed_inventory 
                     (feed_use_id, feuse_id, source_type, building_tracking_receipt, category, unit, quantity, date, driver, feed_time, status, created_by, created_at, updated_at) 
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                     RETURNING *`,
                    [
                        feedUseId,
                        feuseId,
                        row.source_type,
                        row.building_tracking_receipt,
                        row.category,
                        row.unit || 'Kilos',
                        signedQuantity,
                        row.date || null,
                        row.driver || null,
                        row.feed_time || null,
                        row.status || 'Pending',
                        createdBy,
                        new Date().toISOString(),
                        new Date().toISOString()
                    ]
                );

                results.push(result.rows[0]);
            }

            if (startFeUseNum !== null) {
                await client.query("SELECT setval('feuse_id_seq', $1, true)", [startFeUseNum - 1]);
            }

            await client.query('COMMIT');
            return results;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    async getFeedInventorySummary() {
        const query = 'SELECT * FROM feed_inventory_summary';
        const result = await this.db.query(query);
        return result.rows;
    }

    async getFeedUsage() {
        const query = `
            SELECT 
                fi.feuse_id, 
                fi.feed_use_id, 
                fi.source_type, 
                fi.date,
                COALESCE(lb.building_name, fi.building_tracking_receipt) as building_name,
                fi.category, 
                fi.driver, 
                fi.feed_time
            FROM feed_inventory fi
            LEFT JOIN layer_buildings lb ON lb.building_id = SUBSTRING(fi.building_tracking_receipt FROM 3)
            WHERE fi.source_type = 'consumption'
            ORDER BY fi.id DESC
        `;
        const result = await this.db.query(query);
        return result.rows;
    }
}

module.exports = FeedInventoryController;
