// routes/requestRoutes.js
import express from 'express';
import auth from '../middleware/auth.js';
import * as requestController from '../controllers/requestController.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/validation.js';

const router = express.Router();

// Protected routes
router.get('/', auth, asyncHandler(requestController.getAllRequests));
router.get('/department/:departmentName', auth, asyncHandler(requestController.getRequestsByDepartment));

router.get('/lab/:labId', auth, validateObjectId, asyncHandler(requestController.getRequestsByLab));

router.get('/stats/pending', auth, asyncHandler(requestController.getPendingRequestsCount));

router.post('/', auth, asyncHandler(requestController.createRequest));

router.put('/:requestId', auth, validateObjectId, asyncHandler(requestController.updateRequestStatus));


export default router;
