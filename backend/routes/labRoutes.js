// routes/labRoutes.js
import express from 'express';
import {
  getAllLabs,
  getLabById,
  createLab,
  updateLab,
  deleteLab,
  addAssistant,
  removeAssistant
} from '../controllers/labController.js';
import auth from '../middleware/auth.js';
import { isHOD, isAdminOrHODOrLabIncharge } from '../middleware/roles.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', asyncHandler(getAllLabs));
router.get('/:id', validateObjectId, asyncHandler(getLabById));

// Protected routes - HOD only (labs should be created dynamically by HOD)
router.post('/', auth, isHOD, asyncHandler(createLab));
router.put('/:id', auth, isHOD, validateObjectId, asyncHandler(updateLab));
router.delete('/:id', auth, isHOD, validateObjectId, asyncHandler(deleteLab));

// Protected routes - Admin/HOD/Lab Incharge
router.post('/:id/assistants', auth, isAdminOrHODOrLabIncharge, validateObjectId, asyncHandler(addAssistant));
router.delete('/:id/assistants/:assistantId', auth, isAdminOrHODOrLabIncharge, validateObjectId, asyncHandler(removeAssistant));

export default router;