const express = require('express');
const router = express.Router();
const TurksBranchShiftsController = require('../../Controllers/main-metzeler-controller/turks-branch-shifts-controller');
const pool = require('../../config/database');
const { authenticateToken } = require('../../middleware/authMiddleware');

const controller = new TurksBranchShiftsController(pool);

router.use(authenticateToken);

router.get('/all', async (req, res) => {
    try {
        const shifts = await controller.getAllShifts();
        res.json(shifts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { branch_code, shifts } = req.body;
        if (!branch_code || !shifts || !Array.isArray(shifts) || shifts.length === 0) {
            return res.status(400).json({ error: 'branch_code and shifts array are required' });
        }
        
        const saved = await controller.saveShifts(branch_code, shifts, req.user.id);
        res.status(201).json(saved);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:branchCode', async (req, res) => {
    try {
        const shifts = await controller.getShiftsByBranch(req.params.branchCode);
        res.json(shifts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const shift = await controller.deleteShift(req.params.id);
        if (!shift) {
            return res.status(404).json({ error: 'Shift not found' });
        }
        res.json({ message: 'Shift deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;