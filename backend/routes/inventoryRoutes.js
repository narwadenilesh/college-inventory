// routes/inventoryRoutes.js
import express from 'express';
import {
  getAllInventory,
  getInventoryByLab,
  getInventoryById,
  createInventory,
  updateInventory,
  deleteInventory,
  getInventoryStats
} from '../controllers/inventoryController.js';
import auth from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', asyncHandler(getAllInventory));
router.get('/stats/summary', asyncHandler(getInventoryStats));
router.get('/lab/:labId', validateObjectId, asyncHandler(getInventoryByLab));
router.get('/:id', validateObjectId, asyncHandler(getInventoryById));

// Protected routes
router.post('/', auth, asyncHandler(createInventory));
router.put('/:id', auth, validateObjectId, asyncHandler(updateInventory));
router.delete('/:id', auth, validateObjectId, asyncHandler(deleteInventory));


export default router;