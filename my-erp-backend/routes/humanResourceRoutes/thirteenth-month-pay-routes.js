const express = require('express');
const router = express.Router();
const ThirteenthMonthPayController = require('../../Controllers/main-human-resources-controller/thirteenth-month-pay-controller');
const pool = require('../../config/database');
const controller = new ThirteenthMonthPayController(pool);

// Get all 13th month pay records
router.get('/', async (req, res) => {
    try {
        const records = await controller.getAllThirteenthMonthPay();
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get 13th month pay by year
router.get('/year/:year', async (req, res) => {
    try {
        const { year } = req.params;
        const records = await controller.getThirteenthMonthPayByYear(parseInt(year));
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get 13th month pay by employee
router.get('/employee/:employeeId', async (req, res) => {
    try {
        const records = await controller.getThirteenthMonthPayByEmployee(req.params.employeeId);
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get 13th month totals grouped by employee
router.get('/totals/by-employee', async (req, res) => {
    try {
        const totals = await controller.getThirteenthMonthTotalsByEmployee();
        res.json(totals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get 13th month pay by batch
router.get('/batch/:batchId', async (req, res) => {
    try {
        const records = await controller.getThirteenthMonthPayByBatch(req.params.batchId);
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single record by ID
router.get('/:id', async (req, res) => {
    try {
        const record = await controller.getThirteenthMonthPayById(req.params.id);
        if (record) {
            res.json(record);
        } else {
            res.status(404).json({ error: 'Record not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create multiple 13th month pay records (batch)
router.post('/', async (req, res) => {
    try {
        const { records, batch_id, created_by } = req.body;
        
        if (!records || !Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ error: 'records array is required' });
        }
        
        // Validate required fields for each record
        for (const record of records) {
            if (!record.employee_id || !record.last_name || !record.first_name) {
                return res.status(400).json({ error: 'employee_id, last_name, and first_name are required for each record' });
            }
        }
        
        const result = await controller.createThirteenthMonthPay({
            records,
            batch_id,
            created_by
        });
        
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update single record
router.put('/:id', async (req, res) => {
    try {
        const record = await controller.updateThirteenthMonthPay(req.params.id, req.body);
        if (record) {
            res.json(record);
        } else {
            res.status(404).json({ error: 'Record not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update record status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'status is required' });
        }
        const record = await controller.updateThirteenthMonthPayStatus(req.params.id, status);
        if (record) {
            res.json(record);
        } else {
            res.status(404).json({ error: 'Record not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update batch status
router.patch('/batch/:batchId/status', async (req, res) => {
    try {
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ error: 'status is required' });
        }
        const records = await controller.updateBatchStatus(req.params.batchId, status);
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get summary for a year
router.get('/summary/:year', async (req, res) => {
    try {
        const summary = await controller.getThirteenthMonthPaySummary(parseInt(req.params.year));
        res.json(summary);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get totals by status for a year
router.get('/totals/:year', async (req, res) => {
    try {
        const totals = await controller.getThirteenthMonthPayTotalsByStatus(parseInt(req.params.year));
        res.json(totals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get prorated paid to date for a year
router.get('/prorated-paid/:year', async (req, res) => {
    try {
        const result = await controller.getProratedPaidToDate(parseInt(req.params.year));
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get last year total payouts
router.get('/last-year-payouts/:year', async (req, res) => {
    try {
        const result = await controller.getLastYearTotalPayouts(parseInt(req.params.year));
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete single record
router.delete('/:id', async (req, res) => {
    try {
        const record = await controller.deleteThirteenthMonthPay(req.params.id);
        if (record) {
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Record not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create batch_payroll from 13th month pay batch
router.post('/create-batch-payroll', async (req, res) => {
    try {
        const { batch_id, created_by } = req.body;
        
        if (!batch_id) {
            return res.status(400).json({ error: 'batch_id is required' });
        }
        
        const batch = await controller.createBatchPayrollFrom13thMonth(batch_id, created_by);
        res.status(201).json(batch);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;