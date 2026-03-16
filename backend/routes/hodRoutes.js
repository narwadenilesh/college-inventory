// routes/hodRoutes.js
import express from 'express';
import {
  getLabsByDepartment,
  getInventoryByLab
} from '../controllers/hodController.js';
import auth from '../middleware/auth.js';
import { isHOD } from '../middleware/roles.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/validation.js';

const router = express.Router();

// Protected routes - HOD only
router.get('/labs/:department', auth, isHOD, asyncHandler(getLabsByDepartment));
router.get('/lab/:labId/inventory', auth, isHOD, validateObjectId, asyncHandler(getInventoryByLab));

export default router;
