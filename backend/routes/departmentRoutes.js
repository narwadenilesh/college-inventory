// routes/departmentRoutes.js
import express from 'express';
import {
  getDepartments,
  addDepartment
} from '../controllers/departmentController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.get('/', asyncHandler(getDepartments));
router.post('/add', asyncHandler(addDepartment));

export default router;
