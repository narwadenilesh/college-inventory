// routes/reportRoutes.js
import express from 'express';
import auth from '../middleware/auth.js';
import { generateInventoryPDF, generateInventoryExcel } from '../controllers/reportController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Protected routes
router.get('/inventory/pdf', auth, asyncHandler(generateInventoryPDF));
router.get('/inventory/excel', auth, asyncHandler(generateInventoryExcel));

export default router;
