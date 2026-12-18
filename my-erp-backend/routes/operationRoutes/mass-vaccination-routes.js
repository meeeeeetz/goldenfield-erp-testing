const express = require('express');
const router = express.Router();
const MassVaccinationController = require('../../Controllers/main-operations-controller/mass-vaccination-controller');
const { authenticateToken, requireModulePermission } = require('../../middleware/authMiddleware');

const controller = new MassVaccinationController(require('../../config/database'));

router.use(authenticateToken);
router.use(requireModulePermission('operations-layer-buildings'));

router.get('/:buildingId', async (req, res) => {
    try {
        const vaccinations = await controller.getVaccinationsByBuilding(req.params.buildingId);
        res.json(vaccinations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const vaccinations = await controller.getAllVaccinations();
        res.json(vaccinations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/last/:buildingId', async (req, res) => {
    try {
        const vaccination = await controller.getLastVaccination(req.params.buildingId);
        res.json(vaccination);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updated = await controller.updateVaccination(req.params.id, req.body);
        if (updated) {
            res.json(updated);
        } else {
            res.status(404).json({ error: 'Vaccination record not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const created_by = req.user?.name || req.user?.first_name || req.user?.email || null;
        const records = Array.isArray(req.body) ? req.body : [req.body];
        const payload = records.map(r => ({ ...r, created_by }));
        const saved = await controller.saveVaccinations(payload);
        res.status(201).json(saved);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
