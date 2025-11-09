import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import orderRoutes from './routes/orderRoutes.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import { initKafka } from './kafka/kafkaConfig.js';
import { logger } from './config/logger.js';
import { initWebSocketServer } from './config/websocket.js';

// Import inventory service to start it
import './services/inventoryService.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/orders', orderRoutes);
app.use('/api', productRoutes);
app.use('/api', authRoutes);
app.use('/api', cartRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Event-Driven Order Processing API',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// Initialize WebSocket server
initWebSocketServer(httpServer);

// Start server first (don't wait for MongoDB)
httpServer.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\n✅ Backend API running at http://localhost:${PORT}`);
  console.log(`✅ WebSocket server at ws://localhost:${PORT}/ws`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health\n`);
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-driven-orders')
  .then(() => {
    logger.info('Connected to MongoDB');
    console.log('✅ MongoDB connected successfully\n');
    
    // Initialize Kafka
    return initKafka();
  })
  .then(() => {
    logger.info('Kafka initialized');
  })
  .catch((error) => {
    logger.error('Database connection error:', error);
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('⚠️  Server is running but database operations will fail');
    console.error('💡 Make sure MongoDB is installed and running\n');
  });

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await mongoose.connection.close();
  process.exit(0);
});

export { app, httpServer };
