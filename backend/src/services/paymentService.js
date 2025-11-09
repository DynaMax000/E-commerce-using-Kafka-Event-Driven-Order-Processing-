import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Order } from '../models/Order.js';
import { Event } from '../models/Event.js';
import { logger } from '../config/logger.js';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-driven-orders')
  .then(() => logger.info('✅ Payment Service: Connected to MongoDB'))
  .catch(err => logger.error('❌ Payment Service: MongoDB connection error:', err));

const processPayment = async (orderId, totalAmount) => {
  try {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate payment success/failure (90% success rate)
    const success = Math.random() > 0.1;

    if (success) {
      return {
        success: true,
        transactionId: `TXN-${Date.now()}`,
        amount: totalAmount
      };
    } else {
      return {
        success: false,
        reason: 'Payment declined by processor'
      };
    }
  } catch (error) {
    logger.error('Error processing payment:', error);
    return { success: false, reason: error.message };
  }
};

const processInventoryReserved = async (order) => {
  const { orderId } = order;

  logger.info(`🔄 Processing payment for order: ${orderId}`);

  const result = await processPayment(orderId, order.totalAmount);

  if (result.success) {
    // Update order status
    await Order.findOneAndUpdate(
      { orderId },
      { status: 'PAYMENT_AUTHORIZED', $inc: { version: 1 } }
    );

    // Create success event
    const successEvent = {
      eventId: uuidv4(),
      orderId,
      eventType: 'PaymentAuthorized',
      payload: {
        orderId,
        transactionId: result.transactionId,
        amount: result.amount,
        authorizedAt: new Date()
      },
      timestamp: new Date(),
      correlationId: orderId
    };

    await Event.create(successEvent);
    logger.info(`✅ Payment authorized for order: ${orderId}`);
  } else {
    // Update order status to failed
    await Order.findOneAndUpdate(
      { orderId },
      { status: 'FAILED', $inc: { version: 1 } }
    );

    // Create failure event
    const failureEvent = {
      eventId: uuidv4(),
      orderId,
      eventType: 'PaymentAuthorizationFailed',
      payload: {
        orderId,
        reason: result.reason,
        failedAt: new Date()
      },
      timestamp: new Date(),
      correlationId: orderId
    };

    await Event.create(failureEvent);
    logger.warn(`❌ Payment authorization failed for order: ${orderId} - ${result.reason}`);
  }
};

// Poll database for orders with inventory reserved
const pollForOrders = async () => {
  try {
    const orders = await Order.find({ status: 'INVENTORY_RESERVED' });
    
    for (const order of orders) {
      await processInventoryReserved(order);
    }
  } catch (error) {
    logger.error('❌ Error polling for orders:', error);
  }
};

const run = async () => {
  logger.info('🚀 Payment Service started (Polling Mode - No Kafka Required)');
  logger.info('💳 Checking for INVENTORY_RESERVED orders every 3 seconds...');
  
  // Poll every 3 seconds
  setInterval(pollForOrders, 3000);
  
  // Run immediately on start
  pollForOrders();
};

run();
