const express = require('express');
const router = express.Router();
const TurksFinalScheduleController = require('../../Controllers/main-metzeler-controller/turks-final-schedule-controller');
const pool = require('../../config/database');
const { authenticateToken } = require('../../middleware/authMiddleware');

const controller = new TurksFinalScheduleController(pool);

router.use(authenticateToken);

router.post('/', async (req, res) => {
    try {
        const { schedule } = req.body;
        if (!schedule || !Array.isArray(schedule) || schedule.length === 0) {
            return res.status(400).json({ error: 'Schedule array is required' });
        }
        
        const saved = await controller.saveSchedule(schedule, req.user.id);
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
        const schedule = await controller.getByDateRange(dateStart, dateEnd);
        res.json(schedule);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/', async (req, res) => {
    try {
        const { dateStart, dateEnd } = req.query;
        if (!dateStart || !dateEnd) {
            return res.status(400).json({ error: 'dateStart and dateEnd query parameters are required' });
        }
        const deleted = await controller.deleteByDateRange(dateStart, dateEnd);
        res.json({ message: 'Schedule cleared', deleted: deleted.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/duty-counts', async (req, res) => {
    try {
        const counts = await controller.getEmployeeDutyCounts();
        res.json(counts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;