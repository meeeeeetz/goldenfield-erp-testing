const express = require('express');
const router = express.Router();
const TurksScheduleTemplateController = require('../../Controllers/main-metzeler-controller/turks-schedule-template-controller');
const pool = require('../../config/database');
const { authenticateToken } = require('../../middleware/authMiddleware');

const controller = new TurksScheduleTemplateController(pool);

router.use(authenticateToken);

// Save complete schedule template (Step 1+2+3 data)
router.post('/', async (req, res) => {
    try {
        const { dateStart, dateEnd, paxRequirements, employeeRequests, branchShiftsSnapshot } = req.body;
        if (!dateStart || !dateEnd) {
            return res.status(400).json({ error: 'dateStart and dateEnd are required' });
        }
        
        const template = await controller.saveTemplate({
            dateStart,
            dateEnd,
            paxRequirements: paxRequirements || [],
            employeeRequests: employeeRequests || [],
            branchShiftsSnapshot: branchShiftsSnapshot || {},
            createdBy: req.user.id
        });
        res.status(201).json(template);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get template by date range
router.get('/', async (req, res) => {
    try {
        const { dateStart, dateEnd } = req.query;
        if (!dateStart || !dateEnd) {
            return res.status(400).json({ error: 'dateStart and dateEnd query parameters are required' });
        }
        const template = await controller.getTemplateByDateRange(dateStart, dateEnd);
        res.json(template);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// List all saved templates
router.get('/list', async (req, res) => {
    try {
        const templates = await controller.listTemplates();
        res.json(templates);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Auto-generate schedule from template
router.post('/:id/generate', async (req, res) => {
    try {
        console.log('POST /schedule-templates/:id/generate called with id:', req.params.id);
        const result = await controller.generateSchedule(req.params.id);
        res.json(result);
    } catch (error) {
        console.error('Generate schedule error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete template
router.delete('/:id', async (req, res) => {
    try {
        const template = await controller.deleteTemplate(req.params.id);
        if (!template) {
            return res.status(404).json({ error: 'Template not found' });
        }
        res.json({ message: 'Template deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;