import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getWishlist,
  addToWishlist,
  removeFromWishlist
} from '../controllers/cartController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All cart routes require authentication
router.get('/cart', authenticateToken, getCart);
router.post('/cart', authenticateToken, addToCart);
router.put('/cart/:productId', authenticateToken, updateCartItem);
router.delete('/cart/:productId', authenticateToken, removeFromCart);
router.delete('/cart', authenticateToken, clearCart);

// Wishlist routes
router.get('/wishlist', authenticateToken, getWishlist);
router.post('/wishlist', authenticateToken, addToWishlist);
router.delete('/wishlist/:productId', authenticateToken, removeFromWishlist);

export default router;
