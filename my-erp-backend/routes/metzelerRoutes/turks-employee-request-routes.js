const express = require('express');
const router = express.Router();
const TurksEmployeeRequestController = require('../../Controllers/main-metzeler-controller/turks-employee-request-controller');
const pool = require('../../config/database');
const { authenticateToken } = require('../../middleware/authMiddleware');

const controller = new TurksEmployeeRequestController(pool);

router.use(authenticateToken);

router.post('/', async (req, res) => {
    try {
        const { requests } = req.body;
        if (!requests || !Array.isArray(requests) || requests.length === 0) {
            return res.status(400).json({ error: 'Requests array is required' });
        }
        
        const saved = await controller.saveRequests(requests, req.user.id);
        res.status(201).json(saved);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const { dateStart, dateEnd } = req.query;
        if (!dateStart || !dateEnd) {
            return res.status(400).json({ error: 'dateStart and dateEnd query parameters are required' });
        }
        const requests = await controller.getRequestsByDateRange(dateStart, dateEnd);
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const request = await controller.deleteRequest(req.params.id);
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }
        res.json({ message: 'Request deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;