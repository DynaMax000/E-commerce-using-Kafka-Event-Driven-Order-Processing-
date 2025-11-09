import { Kafka } from 'kafkajs';
import { logger } from '../config/logger.js';

let kafka;
let producer;
let admin;

export const initKafka = async () => {
  try {
    // Note: Without Docker, you need to install and run Kafka locally
    // For development without Kafka, you can comment out this initialization
    
    const brokers = process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'];
    
    kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'order-processing-system',
      brokers: brokers,
      retry: {
        initialRetryTime: 100,
        retries: 8
      }
    });

    producer = kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000
    });

    admin = kafka.admin();

    // Connect producer
    await producer.connect();
    logger.info('Kafka producer connected');

    // Create topics
    await createTopics();

    return { kafka, producer, admin };
  } catch (error) {
    logger.warn('Kafka initialization failed. Running without Kafka:', error.message);
    logger.warn('To use Kafka, please install and run Kafka locally or update the connection settings.');
    
    // Return mock implementations for development without Kafka
    return {
      kafka: null,
      producer: {
        send: async () => {
          logger.info('Mock Kafka send - Kafka not available');
          return [];
        },
        connect: async () => {},
        disconnect: async () => {}
      },
      admin: null
    };
  }
};

export const createTopics = async () => {
  if (!admin) return;

  try {
    await admin.connect();

    const topics = [
      'order-events',
      'inventory-events',
      'payment-events',
      'shipping-events',
      'order-saga'
    ];

    const existingTopics = await admin.listTopics();
    const topicsToCreate = topics
      .filter(topic => !existingTopics.includes(topic))
      .map(topic => ({
        topic,
        numPartitions: 3,
        replicationFactor: 1
      }));

    if (topicsToCreate.length > 0) {
      await admin.createTopics({
        topics: topicsToCreate,
        waitForLeaders: true
      });
      logger.info('Kafka topics created:', topicsToCreate.map(t => t.topic).join(', '));
    }

    await admin.disconnect();
  } catch (error) {
    logger.error('Error creating Kafka topics:', error);
  }
};

export const publishEvent = async (topic, event) => {
  if (!producer) {
    const error = new Error('Kafka producer not available. Event streaming service is not connected.');
    logger.error('Kafka producer not available:', error.message);
    throw error;
  }

  try {
    await producer.send({
      topic,
      messages: [{
        key: event.orderId || event.eventId,
        value: JSON.stringify(event),
        headers: {
          correlationId: event.correlationId || event.orderId,
          eventType: event.eventType
        }
      }]
    });
    logger.info(`Event published to ${topic}:`, event.eventType);
  } catch (error) {
    logger.error(`Error publishing event to ${topic}:`, error.message);
    throw error;
  }
};

export const getProducer = () => producer;
export const getKafka = () => kafka;
