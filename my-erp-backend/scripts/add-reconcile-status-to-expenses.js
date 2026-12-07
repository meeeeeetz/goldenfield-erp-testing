const pool = require('../config/database');

async function addReconcileStatusColumn() {
    const client = await pool.connect();
    try {
        console.log('Adding reconcile_status column to expenses table...');
        
        // Add the tracking_id column if not exists
        await client.query(`
            ALTER TABLE expenses 
            ADD COLUMN IF NOT EXISTS tracking_id VARCHAR(50) UNIQUE
        `);
        console.log('tracking_id column added (if not existed)');

        // Add the reconcile_status column
        await client.query(`
            ALTER TABLE expenses 
            ADD COLUMN IF NOT EXISTS reconcile_status VARCHAR(50) NOT NULL DEFAULT 'Unreconciled'
        `);
        console.log('reconcile_status column added successfully');

        // Backfill existing records
        console.log('Backfilling existing records with Unreconciled...');
        const result = await client.query(`
            UPDATE expenses 
            SET reconcile_status = 'Unreconciled' 
            WHERE reconcile_status IS NULL
        `);
        console.log(`Updated ${result.rowCount} records`);

        // Create index for performance
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_expenses_tracking_id ON expenses(tracking_id)
        `);
        console.log('tracking_id index created successfully');

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_expenses_reconcile_status ON expenses(reconcile_status)
        `);
        console.log('reconcile_status index created successfully');

        console.log('Migration completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

addReconcileStatusColumn();