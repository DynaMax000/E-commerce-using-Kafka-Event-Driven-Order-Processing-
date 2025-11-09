import { v4 as uuidv4 } from 'uuid';
import { Order } from '../models/Order.js';
import { Event } from '../models/Event.js';
import { publishEvent } from '../kafka/kafkaConfig.js';
import { logger } from '../config/logger.js';
import { broadcastOrderUpdate } from '../config/websocket.js';

export const createOrder = async (req, res) => {
  try {
    console.log('📝 Creating order - Request body:', req.body);
    
    const { customerId, items, totalAmount } = req.body;

    // Validation
    if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
      console.log('❌ Validation failed');
      return res.status(400).json({ 
        error: 'Invalid order data. CustomerId and items are required.' 
      });
    }

    // Generate order ID
    const orderId = uuidv4();
    console.log('✅ Generated order ID:', orderId);

    // Create order
    const order = new Order({
      orderId,
      customerId,
      items,
      totalAmount: totalAmount || items.reduce((sum, item) => sum + (item.quantity * item.price), 0),
      status: 'PENDING',
      version: 0
    });

    console.log('💾 Saving order to database...');
    await order.save();
    console.log('✅ Order saved successfully');

    // Create event
    const event = {
      eventId: uuidv4(),
      orderId,
      eventType: 'OrderCreated',
      payload: {
        orderId,
        customerId,
        items,
        totalAmount: order.totalAmount
      },
      timestamp: new Date(),
      correlationId: orderId,
      version: 1
    };

    // Save event to MongoDB
    console.log('📊 Saving event to database...');
    await Event.create(event);
    console.log('✅ Event saved successfully');

    // Publish event to Kafka
    try {
      await publishEvent('order-events', event);
      console.log('✅ Event published to Kafka');
      
      logger.info(`Order created: ${orderId}`);

      // Broadcast via WebSocket
      broadcastOrderUpdate(orderId, event);

      res.status(201).json({
        message: 'Order created successfully',
        orderId,
        status: order.status
      });
      
    } catch (kafkaError) {
      console.log('❌ Kafka publish failed:', kafkaError.message);
      logger.error('Kafka publish failed:', kafkaError);
      
      // Delete the order since Kafka is required for processing
      await Order.deleteOne({ orderId });
      await Event.deleteOne({ eventId: event.eventId });
      
      return res.status(503).json({ 
        error: 'Service temporarily unavailable',
        message: 'Unable to process order at this time. Kafka event streaming service is not available. Please try again later.',
        details: 'The order processing system requires Kafka to be running.'
      });
    }

  } catch (error) {
    logger.error('Error creating order:', error);
    console.error('❌ Error creating order:', error);
    res.status(500).json({ 
      error: 'Failed to create order',
      message: error.message,
      details: error.stack
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const { status, customerId, limit = 50, skip = 0 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (customerId) query.customerId = customerId;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    res.json(orders);
  } catch (error) {
    logger.error('Error fetching orders:', error);
    res.status(500).json({ 
      error: 'Failed to fetch orders',
      message: error.message 
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    logger.error('Error fetching order:', error);
    res.status(500).json({ 
      error: 'Failed to fetch order',
      message: error.message 
    });
  }
};

export const getOrderEvents = async (req, res) => {
  try {
    const { orderId } = req.params;

    const events = await Event.find({ orderId })
      .sort({ timestamp: 1 });

    res.json(events);
  } catch (error) {
    logger.error('Error fetching order events:', error);
    res.status(500).json({ 
      error: 'Failed to fetch order events',
      message: error.message 
    });
  }
};

export const getOrderStats = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Order.countDocuments();

    const statsMap = {
      total,
      pending: 0,
      completed: 0,
      failed: 0
    };

    stats.forEach(stat => {
      if (stat._id === 'COMPLETED') statsMap.completed = stat.count;
      else if (stat._id === 'FAILED') statsMap.failed = stat.count;
      else if (['PENDING', 'PROCESSING', 'INVENTORY_RESERVED', 'PAYMENT_AUTHORIZED'].includes(stat._id)) {
        statsMap.pending += stat.count;
      }
    });

    res.json(statsMap);
  } catch (error) {
    logger.error('Error fetching order stats:', error);
    res.status(500).json({ 
      error: 'Failed to fetch order stats',
      message: error.message 
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const order = await Order.findOneAndUpdate(
      { orderId },
      { 
        status, 
        updatedAt: new Date(),
        $inc: { version: 1 }
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    logger.error('Error updating order status:', error);
    res.status(500).json({ 
      error: 'Failed to update order status',
      message: error.message 
    });
  }
};
