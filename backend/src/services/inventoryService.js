import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Order } from '../models/Order.js';
import { Event } from '../models/Event.js';
import { Product } from '../models/Product.js';
import { logger } from '../config/logger.js';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-driven-orders')
  .then(() => logger.info('✅ Inventory Service: Connected to MongoDB'))
  .catch(err => logger.error('❌ Inventory Service: MongoDB connection error:', err));

const reserveInventory = async (orderId, items) => {
  try {
    logger.info(`📦 Checking inventory for ${items.length} items`);
    
    // Check if all items are available in database
    for (const item of items) {
      const product = await Product.findOne({ productId: item.productId });
      
      if (!product) {
        logger.warn(`❌ Product not found: ${item.productId}`);
        return {
          success: false,
          reason: `Product ${item.productId} not found`
        };
      }
      
      logger.info(`   Product ${item.productId}: Need ${item.quantity}, Available: ${product.stock}`);
      
      if (product.stock < item.quantity) {
        logger.warn(`❌ Insufficient stock for ${item.productId}`);
        return {
          success: false,
          reason: `Insufficient inventory for product ${product.name}. Needed: ${item.quantity}, Available: ${product.stock}`
        };
      }
    }

    // Reserve inventory by updating Product stock
    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        { productId: item.productId },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      
      logger.info(`   ✅ Reserved ${item.quantity} units of ${item.productId}. Remaining: ${product.stock}`);
      
      // Broadcast stock update to WebSocket clients
      const { broadcastStockUpdate } = await import('../config/websocket.js');
      broadcastStockUpdate(item.productId, product.stock);
    }

    return { success: true };
  } catch (error) {
    logger.error('❌ Error reserving inventory:', error);
    return { success: false, reason: error.message };
  }
};

const processOrderCreated = async (order) => {
  const { orderId, items } = order;

  logger.info(`🔄 Processing inventory reservation for order: ${orderId}`);

  try {
    const reserveResult = await reserveInventory(orderId, items);
    
    if (reserveResult.success) {
      // Update order status
      await Order.findOneAndUpdate(
        { orderId },
        { status: 'INVENTORY_RESERVED', $inc: { version: 1 } }
      );

      // Create success event
      const successEvent = {
        eventId: uuidv4(),
        orderId,
        eventType: 'InventoryReserved',
        payload: {
          orderId,
          items,
          reservedAt: new Date()
        },
        timestamp: new Date(),
        correlationId: orderId
      };

      await Event.create(successEvent);
      logger.info(`✅ Inventory reserved for order: ${orderId}`);
    } else {
      // Update order to failed
      await Order.findOneAndUpdate(
        { orderId },
        { status: 'FAILED', $inc: { version: 1 } }
      );

      const failureEvent = {
        eventId: uuidv4(),
        orderId,
        eventType: 'InventoryReservationFailed',
        payload: {
          orderId,
          reason: reserveResult.reason,
          failedAt: new Date()
        },
        timestamp: new Date(),
        correlationId: orderId
      };

      await Event.create(failureEvent);
      logger.error(`❌ Inventory reservation failed for order: ${orderId}`);
    }
  } catch (error) {
    logger.error('❌ Error processing inventory:', error);
  }
};

// Poll database for new PENDING orders (not PROCESSING)
const pollForOrders = async () => {
  try {
    // Process orders that are PENDING (just created and awaiting inventory reservation)
    const orders = await Order.find({ status: 'PENDING' });
    
    if (orders.length > 0) {
      logger.info(`🔍 Found ${orders.length} pending order(s) to process`);
    }
    
    for (const order of orders) {
      await processOrderCreated(order);
    }
  } catch (error) {
    logger.error('❌ Error polling for orders:', error);
  }
};

const run = async () => {
  logger.info('🚀 Inventory Service started (Polling Mode - No Kafka Required)');
  logger.info('📊 Checking for PROCESSING orders every 3 seconds...');
  
  // Poll every 3 seconds
  setInterval(pollForOrders, 3000);
  
  // Run immediately on start
  pollForOrders();
};

run();
