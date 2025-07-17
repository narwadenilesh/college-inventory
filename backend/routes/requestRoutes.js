const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requestController = require('../controllers/requestController');

// Get all requests
router.get('/', auth, requestController.getAllRequests);

// Get requests by department
router.get('/department/:departmentName', auth, requestController.getRequestsByDepartment);

// Get requests by lab
router.get('/lab/:labId', auth, requestController.getRequestsByLab);

// Create a new request
router.post('/', auth, requestController.createRequest);

// Update request status
router.put('/:requestId', auth, requestController.updateRequestStatus);

// Get pending requests count
router.get('/stats/pending', auth, requestController.getPendingRequestsCount);

module.exports = router;
