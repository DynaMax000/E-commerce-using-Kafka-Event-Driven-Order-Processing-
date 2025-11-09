import { logger } from '../config/logger.js';
import { getProducer } from './kafkaConfig.js';

// Dead Letter Queue configuration
export const DLQ_CONFIG = {
  maxRetries: 3,
  retryDelays: [1000, 5000, 15000], // Exponential backoff: 1s, 5s, 15s
  topics: {
    'order-events': 'order-events-dlq',
    'inventory-events': 'inventory-events-dlq',
    'payment-events': 'payment-events-dlq',
    'shipping-events': 'shipping-events-dlq'
  }
};

// In-memory retry store (in production, use Redis)
const retryStore = new Map();

export const processWithRetry = async (eventId, processFn, context = {}) => {
  const retryKey = `${eventId}`;
  const retryInfo = retryStore.get(retryKey) || { attempts: 0, lastError: null };

  try {
    // Execute the processing function
    await processFn();
    
    // Success - remove from retry store
    retryStore.delete(retryKey);
    return { success: true };
    
  } catch (error) {
    retryInfo.attempts++;
    retryInfo.lastError = error.message;
    retryInfo.lastAttempt = new Date();
    
    logger.error(`Processing failed for event ${eventId}, attempt ${retryInfo.attempts}:`, error);
    
    if (retryInfo.attempts >= DLQ_CONFIG.maxRetries) {
      // Max retries reached - send to DLQ
      logger.error(`Max retries reached for event ${eventId}, sending to DLQ`);
      await sendToDLQ(context.topic, context.event, error);
      retryStore.delete(retryKey);
      return { success: false, dlq: true };
    } else {
      // Schedule retry
      retryStore.set(retryKey, retryInfo);
      const delay = DLQ_CONFIG.retryDelays[retryInfo.attempts - 1] || 15000;
      
      logger.info(`Scheduling retry for event ${eventId} in ${delay}ms`);
      setTimeout(async () => {
        await processWithRetry(eventId, processFn, context);
      }, delay);
      
      return { success: false, retry: true, attempts: retryInfo.attempts };
    }
  }
};

export const sendToDLQ = async (sourceTopic, event, error) => {
  const producer = getProducer();
  const dlqTopic = DLQ_CONFIG.topics[sourceTopic] || `${sourceTopic}-dlq`;
  
  try {
    const dlqMessage = {
      ...event,
      dlq: {
        originalTopic: sourceTopic,
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        retries: DLQ_CONFIG.maxRetries
      }
    };
    
    await producer.send({
      topic: dlqTopic,
      messages: [{
        key: event.orderId || event.eventId,
        value: JSON.stringify(dlqMessage),
        headers: {
          'x-dlq': 'true',
          'x-original-topic': sourceTopic,
          'x-error': error.message
        }
      }]
    });
    
    logger.info(`Event sent to DLQ: ${dlqTopic}`);
  } catch (dlqError) {
    logger.error('Failed to send event to DLQ:', dlqError);
  }
};

export const getRetryStats = () => {
  return {
    pendingRetries: retryStore.size,
    items: Array.from(retryStore.entries()).map(([key, value]) => ({
      eventId: key,
      attempts: value.attempts,
      lastError: value.lastError,
      lastAttempt: value.lastAttempt
    }))
  };
};
