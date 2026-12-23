const express = require('express');
const router = express.Router();
const LayerBuildingsController = require('../../Controllers/main-operations-controller/layer-buildings-controller');
const pool = require('../../config/database');
const { authenticateToken, requireModulePermission } = require('../../middleware/authMiddleware');

const controller = new LayerBuildingsController(pool);

router.use(authenticateToken);
router.use(requireModulePermission('operations-layer-buildings'));

router.get('/buildings', async (req, res) => {
    try {
        const buildings = await controller.getAllBuildings();
        res.json(buildings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/buildings/active', async (req, res) => {
    try {
        const buildings = await controller.getActiveBuildings();
        res.json(buildings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/by-building-date/:buildingId', async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) {
            return res.status(400).json({ error: 'Date is required' });
        }
        const report = await controller.getReportByBuildingDate(req.params.buildingId, date);
        res.json({ exists: Boolean(report), report: report || null });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/previous/:buildingId', async (req, res) => {
    try {
        const now = new Date();
        const date = req.query.date || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const report = await controller.getPreviousReport(req.params.buildingId, date);
        if (report) {
            res.json(report);
        } else {
            res.status(200).json({
                id: null,
                building_id: req.params.buildingId,
                date,
                electricity_reading: null,
                water_reading: null,
                production_reading: null
            });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/feeds-consumed/:buildingId', async (req, res) => {
    try {
        const records = await controller.getFeedsConsumed(req.params.buildingId);
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/buildings/next-id', async (req, res) => {
    try {
        const nextId = await controller.getNextBuildingId();
        res.json({ building_id: nextId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/buildings/:buildingId', async (req, res) => {
    try {
        const building = await controller.getBuildingById(req.params.buildingId);
        if (building) {
            res.json(building);
        } else {
            res.status(404).json({ error: 'Building not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/buildings', async (req, res) => {
    try {
        const created_by = req.user?.name || req.user?.first_name || req.user?.email || null;
        const building = await controller.createBuilding({ ...req.body, created_by });
        res.status(201).json(building);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/buildings/:buildingId', async (req, res) => {
    try {
        const building = await controller.updateBuilding(req.params.buildingId, req.body);
        if (building) {
            res.json(building);
        } else {
            res.status(404).json({ error: 'Building not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/buildings/:buildingId', async (req, res) => {
    try {
        const deleted = await controller.deleteBuilding(req.params.buildingId);
        if (deleted) {
            res.json({ message: 'Building deleted successfully' });
        } else {
            res.status(404).json({ error: 'Building not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const reports = await controller.getAllReports();
        res.json(reports);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:reportId', async (req, res) => {
    try {
        const report = await controller.getReportById(req.params.reportId);
        if (report) {
            res.json(report);
        } else {
            res.status(404).json({ error: 'Report not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const createdBy = req.user?.name || (req.user?.first_name && req.user?.last_name ? `${req.user.first_name} ${req.user.last_name}` : req.user?.first_name || 'admin');
        const report = await controller.saveReport({ ...req.body, created_by: createdBy });
        res.status(201).json(report);
    } catch (error) {
        res.status(error.status || 500).json({ error: error.message });
    }
});

module.exports = router;
