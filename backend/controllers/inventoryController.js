// controllers/inventoryController.js
import InventoryItem from '../models/Inventory.js';
import Lab from '../models/Lab.js';
import mongoose from 'mongoose';

/**
 * Get all inventory items
 * @route GET /api/inventory
 * @access Public
 */
export const getAllInventory = async (req, res) => {
  try {
    const items = await InventoryItem.find()
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    res.json(items);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get inventory items by lab
 * @route GET /api/inventory/lab/:labId
 * @access Public
 */
export const getInventoryByLab = async (req, res) => {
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
    
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get inventory item by ID
 * @route GET /api/inventory/:id
 * @access Public
 */
export const getInventoryById = async (req, res) => {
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
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Create a new inventory item
 * @route POST /api/inventory
 * @access Private
 */
export const createInventory = async (req, res) => {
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
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Update an inventory item
 * @route PUT /api/inventory/:id
 * @access Private
 */
export const updateInventory = async (req, res) => {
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
    
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Delete an inventory item
 * @route DELETE /api/inventory/:id
 * @access Private
 */
export const deleteInventory = async (req, res) => {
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
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get inventory stats summary
 * @route GET /api/inventory/stats/summary
 * @access Public
 */
export const getInventoryStats = async (req, res) => {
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
    res.status(500).json({ error: 'Server error' });
  }
};
