// controllers/statsController.js
import mongoose from 'mongoose';
import Inventory from '../models/Inventory.js';
import Request from '../models/Request.js';
import Lab from '../models/Lab.js';

// Get dashboard stats for a specific lab
export const getLabDashboardStats = async (req, res) => {
  try {
    const { labId } = req.params;
    
    // Get lab details
    const lab = await Lab.findById(labId)
      .populate('department')
      .populate('incharge');
    
    if (!lab) {
      return res.status(404).json({
        success: false,
        error: 'Lab not found'
      });
    }
    
    // Get inventory statistics
    const inventoryStats = await Inventory.aggregate([
      { $match: { lab: mongoose.Types.ObjectId(labId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get category statistics
    const categoryStats = await Inventory.aggregate([
      { $match: { lab: mongoose.Types.ObjectId(labId) } },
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
    
    // Get recent maintenance requests
    const recentRequests = await Request.find()
      .populate({
        path: 'inventory',
        match: { lab: labId }
      })
      .populate('requestedBy')
      .sort({ createdAt: -1 })
      .limit(5);
    
    // Filter out null inventory (those not matching the lab)
    const filteredRequests = recentRequests.filter(req => req.inventory);
    
    // Format the data for the dashboard
    const workingCount = inventoryStats.find(stat => stat._id === 'working')?.count || 0;
    const repairCount = inventoryStats.find(stat => stat._id === 'repair')?.count || 0;
    const damagedCount = inventoryStats.find(stat => stat._id === 'damaged')?.count || 0;
    const totalCount = workingCount + repairCount + damagedCount;
    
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
    
    const dashboardData = {
      lab: {
        name: lab.name,
        departmentName: lab.department.name,
        location: lab.location,
        inchargeName: `${lab.incharge.firstName} ${lab.incharge.lastName}`
      },
      inventoryData: {
        totalInventory: totalCount,
        working: workingCount,
        underRepair: repairCount,
        damaged: damagedCount
      },
      inventoryCategories: formattedCategoryStats,
      maintenanceRequests: filteredRequests.map(req => ({
        id: req._id,
        itemName: req.inventory.name,
        itemId: req.inventory.itemId,
        category: req.inventory.categoryInfo?.name || 'Unknown',
        requestType: req.requestType,
        status: req.status,
        date: req.createdAt,
        requestedBy: `${req.requestedBy.firstName} ${req.requestedBy.lastName}`
      })),
      chartData: formattedCategoryStats.map(cat => ({
        name: cat.name.substring(0, 4), // Abbreviate for chart
        working: cat.working,
        repair: cat.repair,
        damaged: cat.damaged,
        total: cat.total
      }))
    };
    
    res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};