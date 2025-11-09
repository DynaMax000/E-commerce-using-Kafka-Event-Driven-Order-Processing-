import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/auth/register', register);
router.post('/auth/login', login);

// Protected routes
router.get('/auth/profile', authenticateToken, getProfile);
router.put('/auth/profile', authenticateToken, updateProfile);
router.post('/auth/addresses', authenticateToken, addAddress);
router.put('/auth/addresses/:addressId', authenticateToken, updateAddress);
router.delete('/auth/addresses/:addressId', authenticateToken, deleteAddress);

export default router;
