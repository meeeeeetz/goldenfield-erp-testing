const express = require('express');
const router = express.Router();
const MovementController = require('../../Controllers/main-finance-controller/movement-controller');
const pool = require('../../config/database');
const controller = new MovementController(pool);

router.get('/', async (req, res) => {
  try {
    const movements = await controller.getAllMovements();
    res.json(movements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/next-id', async (req, res) => {
  try {
    const nextId = await controller.getNextMovementId();
    res.json({ movement_id: nextId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const movement = await controller.getMovementById(req.params.id);
    if (movement) {
      res.json(movement);
    } else {
      res.status(404).json({ error: 'Movement not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const result = await controller.createMovement(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const result = await controller.updateMovement(req.params.id, req.body);
    if (result) {
      res.json(result);
    } else {
      res.status(404).json({ error: 'Movement not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await controller.deleteMovement(req.params.id);
    if (result) {
      res.json({ message: 'Movement deleted successfully' });
    } else {
      res.status(404).json({ error: 'Movement not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
