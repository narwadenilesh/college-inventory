import express from 'express';
import { loginUser, registerUser, resetPassword, getMe } from '../controllers/authController.js';
import auth from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.post('/login', asyncHandler(loginUser));
router.post('/register', asyncHandler(registerUser)); // Optional: for testing or admin 

// Protected routes
router.get('/me', auth, asyncHandler(getMe));
router.post('/reset-password', auth, asyncHandler(resetPassword));

export default router;
