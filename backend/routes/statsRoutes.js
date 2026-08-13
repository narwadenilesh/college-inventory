// routes/statsRoutes.js
import express from 'express';
import auth from '../middleware/auth.js';
import * as statsController from '../controllers/statsController.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/validation.js';

const router = express.Router();

// Protected routes
router.get('/', auth, (req, res) => {
  res.json({ message: "Stats routes are working" });
});

router.get('/lab/:labId', auth, validateObjectId, asyncHandler(statsController.getLabDashboardStats));

export default router;
