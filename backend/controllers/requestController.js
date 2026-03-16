// controllers/requestController.js
import Request from '../models/Request.js';
import Inventory from '../models/Inventory.js';
import User from '../models/User.js';
import Lab from '../models/Lab.js';

// Get all requests
export const getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate('lab', 'name department')
      .populate('requestedBy', 'name')
      .populate('item', 'name type status serialNumber')
      .sort({ createdAt: -1 });
    
    res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Get requests by department
export const getRequestsByDepartment = async (req, res) => {
  try {
    const { departmentName } = req.params;
    
    // First find all labs that belong to this department
    const labsInDepartment = await Lab.find({ department: departmentName });
    
    if (!labsInDepartment.length) {
      return res.status(200).json([]); // Return empty array if no labs found
    }
    
    // Extract lab IDs
    const labIds = labsInDepartment.map(lab => lab._id);
    
    // Find requests for these labs
    const requests = await Request.find({ lab: { $in: labIds } })
      .populate('lab', 'name department')
      .populate('requestedBy', 'name')
      .populate('item', 'name type status serialNumber')
      .sort({ createdAt: -1 });
    
    res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching department requests:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Get requests by lab
export const getRequestsByLab = async (req, res) => {
  try {
    const { labId } = req.params;
    
    const requests = await Request.find({ lab: labId })
      .populate('lab', 'name department')
      .populate('requestedBy', 'name')
      .populate('item', 'name type status serialNumber')
      .sort({ createdAt: -1 });
    
    res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching lab requests:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Create new request
export const createRequest = async (req, res) => {
  try {
    const { type, title, description, lab, item, estimatedCost } = req.body;
    
    // Validate request type
    if (!['procurement', 'repair', 'disposal'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request type. Must be procurement, repair, or disposal.'
      });
    }
    
    // Create new request
    const newRequest = new Request({
      type,
      title,
      description,
      lab,
      item,
      estimatedCost,
      status: 'pending',
      requestedBy: req.user.userId
    });
    
    const savedRequest = await newRequest.save();
    
    // If this is a repair request and an item is specified, update its status
    if (type === 'repair' && item) {
      await Inventory.findByIdAndUpdate(
        item,
        { status: 'under_repair' }
      );
    }
    
    // Populate the response
    const populatedRequest = await Request.findById(savedRequest._id)
      .populate('lab', 'name department')
      .populate('requestedBy', 'name')
      .populate('item', 'name type status serialNumber');
    
    res.status(201).json(populatedRequest);
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Update request status
export const updateRequestStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, remarks } = req.body;
    
    // Validate status
    if (!['pending', 'approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be pending, approved, rejected, or completed.'
      });
    }
    
    // Find the request
    const request = await Request.findById(requestId);
    
    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }
    
    // Update the request
    request.status = status;
    if (remarks) request.remarks = remarks;
    request.updatedAt = Date.now();
    
    if (status === 'approved' || status === 'rejected') {
      request.approvedBy = req.user.userId;
    }
    
    await request.save();
    
    // If request is completed and was a repair request, update the item status
    if (status === 'completed' && request.type === 'repair' && request.item) {
      await Inventory.findByIdAndUpdate(
        request.item,
        { status: 'working' }
      );
    }
    
    // Populate the response
    const populatedRequest = await Request.findById(request._id)
      .populate('lab', 'name department')
      .populate('requestedBy', 'name')
      .populate('approvedBy', 'name')
      .populate('item', 'name type status serialNumber');
    
    res.status(200).json(populatedRequest);
  } catch (error) {
    console.error('Error updating request status:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};

// Get pending requests count
export const getPendingRequestsCount = async (req, res) => {
  try {
    const count = await Request.countDocuments({ 
      status: { $in: ['pending', 'approved', 'in_progress'] } 
    });
    
    res.status(200).json({ count });
  } catch (error) {
    console.error('Error counting pending requests:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message
    });
  }
};