// controllers/inventoryController.js
const Inventory = require('../models/Inventory');
const Department = require('../models/Department');
const Lab = require('../models/Lab');

// Get all inventory items
exports.getAllInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find()
      .populate('category')
      .populate('lab');
    
    res.status(200).json({
      success: true,
      count: inventory.length,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Get inventory statistics
exports.getInventoryStats = async (req, res) => {
  try {
    // Get total counts by status
    const inventoryStats = await Inventory.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get counts by category and status
    const categoryStats = await Inventory.aggregate([
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      {
        $group: {
          _id: {
            category: '$categoryInfo.name',
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.category',
          total: { $sum: '$count' },
          status: {
            $push: {
              status: '$_id.status',
              count: '$count'
            }
          }
        }
      }
    ]);

    // Format the data for the dashboard
    const formattedCategoryStats = categoryStats.map(category => {
      const working = category.status.find(s => s.status === 'working')?.count || 0;
      const repair = category.status.find(s => s.status === 'repair')?.count || 0;
      const damaged = category.status.find(s => s.status === 'damaged')?.count || 0;
      
      return {
        name: category._id,
        total: category.total,
        working,
        repair,
        damaged
      };
    });

    // Calculate overall stats
    const totalInventory = formattedCategoryStats.reduce((acc, curr) => acc + curr.total, 0);
    const workingTotal = formattedCategoryStats.reduce((acc, curr) => acc + curr.working, 0);
    const repairTotal = formattedCategoryStats.reduce((acc, curr) => acc + curr.repair, 0);
    const damagedTotal = formattedCategoryStats.reduce((acc, curr) => acc + curr.damaged, 0);

    const overallStats = {
      totalInventory,
      working: workingTotal,
      underRepair: repairTotal,
      damaged: damagedTotal
    };

    res.status(200).json({
      success: true,
      data: {
        overall: overallStats,
        categories: formattedCategoryStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Get inventory by lab
exports.getInventoryByLab = async (req, res) => {
  try {
    const { labId } = req.params;
    
    const inventory = await Inventory.find({ lab: labId })
      .populate('category')
      .populate('lab');
    
    res.status(200).json({
      success: true,
      count: inventory.length,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Update inventory item status
exports.updateInventoryStatus = async (req, res) => {
  try {
    const { inventoryId } = req.params;
    const { status } = req.body;
    
    if (!['working', 'repair', 'damaged'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status value. Must be working, repair, or damaged.'
      });
    }
    
    const inventory = await Inventory.findByIdAndUpdate(
      inventoryId,
      { 
        status,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    if (!inventory) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};