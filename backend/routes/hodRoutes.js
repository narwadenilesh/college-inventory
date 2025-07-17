const express = require('express');
const router = express.Router();
const Lab = require('../models/Lab');
const Inventory = require('../models/Inventory');

// Get all labs for a department (HOD view)
router.get('/labs/:department', async (req, res) => {
  try {
    const labs = await Lab.find({ department: req.params.department });
    res.json(labs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch labs', error });
  }
});

// Get all inventory items for a specific lab
router.get('/lab/:labId/inventory', async (req, res) => {
  try {
    const inventory = await Inventory.find({ labId: req.params.labId });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch inventory', error });
  }
});

module.exports = router;
