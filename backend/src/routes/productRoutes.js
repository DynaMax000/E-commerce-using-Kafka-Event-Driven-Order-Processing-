import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateStock,
  getCategories,
  getFeaturedProducts
} from '../controllers/productController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/products', getProducts);
router.get('/products/featured', getFeaturedProducts);
router.get('/products/categories', getCategories);
router.get('/products/:productId', getProductById);

// Admin routes
router.post('/products', authenticateToken, isAdmin, createProduct);
router.put('/products/:productId', authenticateToken, isAdmin, updateProduct);
router.patch('/products/:productId/stock', authenticateToken, isAdmin, updateStock);

export default router;
