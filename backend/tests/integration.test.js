import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../src/server.js';
import { Order } from '../src/models/Order.js';

describe('Order API Integration Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    const testDbUri = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/test-event-orders';
    await mongoose.connect(testDbUri);
  });

  afterAll(async () => {
    // Clean up and disconnect
    await Order.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/orders', () => {
    test('should create a new order', async () => {
      const orderData = {
        customerId: 'CUST-TEST-001',
        items: [
          { productId: 'PROD-001', quantity: 2, price: 29.99 }
        ]
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      expect(response.body).toHaveProperty('orderId');
      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('CREATED');
    });

    test('should return 400 for invalid order data', async () => {
      const invalidData = {
        customerId: 'CUST-TEST-002'
        // Missing items
      };

      const response = await request(app)
        .post('/api/orders')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should calculate total amount correctly', async () => {
      const orderData = {
        customerId: 'CUST-TEST-003',
        items: [
          { productId: 'PROD-001', quantity: 2, price: 10.00 },
          { productId: 'PROD-002', quantity: 1, price: 25.50 }
        ]
      };

      const response = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      const order = await Order.findOne({ orderId: response.body.orderId });
      expect(order.totalAmount).toBe(45.50);
    });
  });

  describe('GET /api/orders', () => {
    test('should return all orders', async () => {
      const response = await request(app)
        .get('/api/orders')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('should filter orders by status', async () => {
      const response = await request(app)
        .get('/api/orders?status=CREATED')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach(order => {
        expect(order.status).toBe('CREATED');
      });
    });
  });

  describe('GET /api/orders/:orderId', () => {
    test('should return order by ID', async () => {
      // First create an order
      const orderData = {
        customerId: 'CUST-TEST-004',
        items: [{ productId: 'PROD-001', quantity: 1, price: 10.00 }]
      };

      const createResponse = await request(app)
        .post('/api/orders')
        .send(orderData)
        .expect(201);

      const orderId = createResponse.body.orderId;

      // Then fetch it
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .expect(200);

      expect(response.body.orderId).toBe(orderId);
    });

    test('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .get('/api/orders/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/orders/stats', () => {
    test('should return order statistics', async () => {
      const response = await request(app)
        .get('/api/orders/stats')
        .expect(200);

      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('pending');
      expect(response.body).toHaveProperty('completed');
      expect(response.body).toHaveProperty('failed');
    });
  });

  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.status).toBe('OK');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});
