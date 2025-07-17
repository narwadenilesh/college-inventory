// routes/inventory.js
const express = require('express');
const router = express.Router();
const InventoryItem = require('../models/Inventory');
const Lab = require('../models/Lab');
const auth = require('../middleware/auth');
const mongoose = require('mongoose')

// Get all inventory items
router.get('/', async (req, res) => {
  try {
    const items = await InventoryItem.find()
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    res.json(items);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get inventory items by lab
router.get('/lab/:labId', async (req, res) => {
  try {
    const items = await InventoryItem.find({ lab: req.params.labId })
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    res.json(items);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    res.status(500).send('Server error');
  }
});

// Get inventory item by ID
router.get('/:id', async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id)
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    
    res.json(item);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    res.status(500).send('Server error');
  }
});

// Create a new inventory item
router.post('/', auth, async (req, res) => {
  try {
    const { 
      name, type, lab, status, purchaseDate, 
      price, vendor, serialNumber, invoiceUrl, notes 
    } = req.body;
    
    // Verify that the lab exists
    const labExists = await Lab.findById(lab);
    if (!labExists) {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    // Check if serial number is already in use
    if (serialNumber) {
      const existingItem = await InventoryItem.findOne({ serialNumber });
      if (existingItem) {
        return res.status(400).json({ message: 'Serial number already in use' });
      }
    }
    
    const newItem = new InventoryItem({
      name,
      type,
      lab,
      status,
      purchaseDate,
      price,
      vendor,
      serialNumber,
      invoiceUrl,
      notes,
      addedBy: req.user.userId
    });
    
    const item = await newItem.save();
    
    // Populate references for response
    const populatedItem = await InventoryItem.findById(item._id)
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    
    res.status(201).json(populatedItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update an inventory item
router.put('/:id', auth, async (req, res) => {
  try {
    const { 
      name, type, lab, status, purchaseDate, 
      price, vendor, serialNumber, invoiceUrl, notes 
    } = req.body;
    
    // Build inventory item object
    const itemFields = {};
    if (name) itemFields.name = name;
    if (type) itemFields.type = type;
    if (lab) {
      // Verify that the lab exists
      const labExists = await Lab.findById(lab);
      if (!labExists) {
        return res.status(404).json({ message: 'Lab not found' });
      }
      itemFields.lab = lab;
    }
    if (status) itemFields.status = status;
    if (purchaseDate) itemFields.purchaseDate = purchaseDate;
    if (price) itemFields.price = price;
    if (vendor) itemFields.vendor = vendor;
    if (serialNumber) {
      // Check if serial number is already in use by another item
      const existingItem = await InventoryItem.findOne({ serialNumber });
      if (existingItem && existingItem._id.toString() !== req.params.id) {
        return res.status(400).json({ message: 'Serial number already in use' });
      }
      itemFields.serialNumber = serialNumber;
    }
    if (invoiceUrl) itemFields.invoiceUrl = invoiceUrl;
    if (notes) itemFields.notes = notes;
    
    let item = await InventoryItem.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    
    item = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      { $set: itemFields },
      { new: true }
    )
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    
    res.json(item);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    
    res.status(500).send('Server error');
  }
});

// delete an inventory item
router.delete('/:id',auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid inventory item ID' });
    }

    const deletedItem = await InventoryItem.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({ message: 'Inventory item deleted successfully' });
  } catch (err) {
    console.error("Delete Error:", err.message, err);
    res.status(500).send('Server error');
  }
});

// Get inventory stats
router.get('/stats/summary', async (req, res) => {
  try {
    const total = await InventoryItem.countDocuments();
    const working = await InventoryItem.countDocuments({ status: 'working' });
    const damaged = await InventoryItem.countDocuments({ status: 'damaged' });
    const underRepair = await InventoryItem.countDocuments({ status: 'under_repair' });
    const disposed = await InventoryItem.countDocuments({ status: 'disposed' });
    
    res.json({
      total,
      working,
      damaged,
      underRepair,
      disposed
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;

