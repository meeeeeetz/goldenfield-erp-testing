const express = require('express');
const router = express.Router();
const FeedInventoryController = require('../../Controllers/main-purchasing-controller/feed-inventory-controller');
const pool = require('../../config/database');
const controller = new FeedInventoryController(pool);
const { authenticateToken, requireModulePermission } = require('../../middleware/authMiddleware');

router.use(authenticateToken);
router.use(requireModulePermission('purchasing-feeds'));

router.get('/next-id', async (req, res) => {
    try {
        const nextId = await controller.getNextFeedUseId();
        res.json({ feuse_id: nextId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/bulk', async (req, res) => {
    try {
        const rows = req.body.rows || [];
        if (!Array.isArray(rows) || rows.length === 0) {
            return res.status(400).json({ error: 'rows array is required' });
        }
        const result = await controller.bulkAddFeedInventory(rows, req.user, req.body.start_feuse_id);
        res.status(201).json({ message: `Saved ${result.length} feed inventory records`, records: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/summary', async (req, res) => {
    try {
        const summary = await controller.getFeedInventorySummary();
        res.json(summary);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/usage', async (req, res) => {
    try {
        const usage = await controller.getFeedUsage();
        res.json(usage);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
