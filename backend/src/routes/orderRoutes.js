import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  getOrderEvents,
  getOrderStats,
  updateOrderStatus
} from '../controllers/orderController.js';

const router = express.Router();

// Create a new order
router.post('/', createOrder);

// Get all orders with optional filters
router.get('/', getOrders);

// Get order statistics
router.get('/stats', getOrderStats);

// Get a specific order by ID
router.get('/:orderId', getOrderById);

// Get all events for a specific order
router.get('/:orderId/events', getOrderEvents);

// Update order status (for manual compensation/retry)
router.patch('/:orderId/status', updateOrderStatus);

export default router;
