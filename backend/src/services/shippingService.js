import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Order } from '../models/Order.js';
import { Event } from '../models/Event.js';
import { logger } from '../config/logger.js';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-driven-orders')
  .then(() => logger.info('✅ Shipping Service: Connected to MongoDB'))
  .catch(err => logger.error('❌ Shipping Service: MongoDB connection error:', err));

const createShipment = async (orderId, items, customerId) => {
  try {
    // Simulate shipping preparation delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate shipping success/failure (95% success rate)
    const success = Math.random() > 0.05;

    if (success) {
      return {
        success: true,
        trackingNumber: `TRACK-${Date.now()}`,
        carrier: 'FastShip Express',
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      };
    } else {
      return {
        success: false,
        reason: 'Shipping address validation failed'
      };
    }
  } catch (error) {
    logger.error('Error creating shipment:', error);
    return { success: false, reason: error.message };
  }
};

const processPaymentAuthorized = async (order) => {
  const { orderId, items, customerId } = order;

  logger.info(`🔄 Processing shipping for order: ${orderId}`);

  const result = await createShipment(orderId, items, customerId);

  if (result.success) {
    // Update order status
    await Order.findOneAndUpdate(
      { orderId },
      { status: 'SHIPPED', $inc: { version: 1 } }
    );

    // Create success event
    const successEvent = {
      eventId: uuidv4(),
      orderId,
      eventType: 'OrderShipped',
      payload: {
        orderId,
        trackingNumber: result.trackingNumber,
        carrier: result.carrier,
        estimatedDelivery: result.estimatedDelivery,
        shippedAt: new Date()
      },
      timestamp: new Date(),
      correlationId: orderId
    };

    await Event.create(successEvent);

    // Mark order as completed
    await Order.findOneAndUpdate(
      { orderId },
      { status: 'COMPLETED', $inc: { version: 1 } }
    );

    const completedEvent = {
      eventId: uuidv4(),
      orderId,
      eventType: 'OrderCompleted',
      payload: {
        orderId,
        completedAt: new Date()
      },
      timestamp: new Date(),
      correlationId: orderId
    };

    await Event.create(completedEvent);
    logger.info(`✅ Order shipped and completed: ${orderId}`);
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
      eventType: 'ShippingFailed',
      payload: {
        orderId,
        reason: result.reason,
        failedAt: new Date()
      },
      timestamp: new Date(),
      correlationId: orderId
    };

    await Event.create(failureEvent);
    logger.warn(`❌ Shipping failed for order: ${orderId} - ${result.reason}`);
  }
};

// Poll database for orders with payment authorized
const pollForOrders = async () => {
  try {
    const orders = await Order.find({ status: 'PAYMENT_AUTHORIZED' });
    
    for (const order of orders) {
      await processPaymentAuthorized(order);
    }
  } catch (error) {
    logger.error('❌ Error polling for orders:', error);
  }
};

const run = async () => {
  logger.info('🚀 Shipping Service started (Polling Mode - No Kafka Required)');
  logger.info('📦 Checking for PAYMENT_AUTHORIZED orders every 3 seconds...');
  
  // Poll every 3 seconds
  setInterval(pollForOrders, 3000);
  
  // Run immediately on start
  pollForOrders();
};

run();
