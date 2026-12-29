const express = require('express');
const router = express.Router();
const MetzelerPaidDuesController = require('../../Controllers/main-metzeler-controller/metzeler-paid-dues-controller');
const pool = require('../../config/database');
const { authenticateToken } = require('../../middleware/authMiddleware');

const controller = new MetzelerPaidDuesController(pool);

router.use(authenticateToken);

router.get('/', async (req, res) => {
    try {
        const paidDues = await controller.getAllPaidDues();
        const result = [];
        for (const pd of paidDues) {
            const items = await controller.getPaidDuesItems(pd.paid_dues_id);
            result.push({ ...pd, items });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/next-id', async (req, res) => {
    try {
        const paidDuesId = await controller.getNextPaidDuesId();
        res.json({ paid_dues_id: paidDuesId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const paidDues = await controller.getPaidDuesById(req.params.id);
        if (!paidDues) {
            return res.status(404).json({ error: 'Paid Dues not found' });
        }
        const items = await controller.getPaidDuesItems(paidDues.paid_dues_id);
        res.json({ ...paidDues, items });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { payment_date, amount, bank_source, dues_ids } = req.body;

        if (!payment_date) {
            return res.status(400).json({ error: 'payment_date is required' });
        }
        if (!amount) {
            return res.status(400).json({ error: 'amount is required' });
        }
        if (!bank_source) {
            return res.status(400).json({ error: 'bank_source is required' });
        }
        if (!Array.isArray(dues_ids) || dues_ids.length === 0) {
            return res.status(400).json({ error: 'At least one dues_id is required' });
        }

        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({ error: 'amount must be a valid positive number' });
        }

        const paidDues = await controller.createPaidDues({
            payment_date,
            amount: parsedAmount,
            bank_source,
            created_by: req.user.id,
            dues_ids
        });

        res.status(201).json(paidDues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const paidDues = await controller.deletePaidDues(req.params.id);
        if (!paidDues) {
            return res.status(404).json({ error: 'Paid Dues not found' });
        }
        res.json({ message: 'Paid Dues deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;