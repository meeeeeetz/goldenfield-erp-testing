const express = require('express');
const router = express.Router();
const MetzelerDuesController = require('../../Controllers/main-metzeler-controller/metzeler-dues-controller');
const pool = require('../../config/database');
const { authenticateToken } = require('../../middleware/authMiddleware');

const controller = new MetzelerDuesController(pool);

router.use(authenticateToken);

router.get('/', async (req, res) => {
    try {
        const dues = await controller.getAllDues();
        res.json(dues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ error: 'Query parameter q is required' });
        }
        const dues = await controller.searchDues(q);
        res.json(dues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const dues = await controller.getDuesById(req.params.id);
        if (!dues) {
            return res.status(404).json({ error: 'Dues not found' });
        }
        res.json(dues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { branch_category, item, status } = req.body;
        if (!branch_category || !item) {
            return res.status(400).json({ error: 'branch_category and item are required' });
        }
        if (status && status !== 'Active' && status !== 'Inactive') {
            return res.status(400).json({ error: 'status must be Active or Inactive' });
        }
        const dues = await controller.createDues({
            branch_category,
            item,
            status,
            created_by: req.user.id
        });
        res.status(201).json(dues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { branch_category, item, status } = req.body;
        if (status !== undefined && status !== 'Active' && status !== 'Inactive') {
            return res.status(400).json({ error: 'status must be Active or Inactive' });
        }
        const dues = await controller.updateDues(req.params.id, { branch_category, item, status });
        if (!dues) {
            return res.status(404).json({ error: 'Dues not found' });
        }
        res.json(dues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const dues = await controller.deleteDues(req.params.id);
        if (!dues) {
            return res.status(404).json({ error: 'Dues not found' });
        }
        res.json({ message: 'Dues deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;