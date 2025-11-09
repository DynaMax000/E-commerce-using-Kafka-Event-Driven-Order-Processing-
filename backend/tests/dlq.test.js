import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { processWithRetry, DLQ_CONFIG } from '../src/kafka/dlqHandler.js';

describe('DLQ Handler Tests', () => {
  beforeEach(() => {
    jest.clearAllTimers();
  });

  test('should succeed on first attempt', async () => {
    const successFn = jest.fn().mockResolvedValue(true);
    
    const result = await processWithRetry('event-123', successFn);

    expect(result.success).toBe(true);
    expect(successFn).toHaveBeenCalledTimes(1);
  });

  test('should retry on failure', async () => {
    let attempts = 0;
    const retryFn = jest.fn().mockImplementation(async () => {
      attempts++;
      if (attempts < 2) {
        throw new Error('Temporary failure');
      }
      return true;
    });

    const result = await processWithRetry('event-456', retryFn, {
      topic: 'test-topic',
      event: { eventId: 'event-456', orderId: 'order-123' }
    });

    // Initial attempt fails, retry scheduled
    expect(result.retry).toBe(true);
    expect(result.attempts).toBe(1);
  });

  test('should have correct DLQ configuration', () => {
    expect(DLQ_CONFIG.maxRetries).toBe(3);
    expect(DLQ_CONFIG.retryDelays).toHaveLength(3);
    expect(DLQ_CONFIG.topics).toHaveProperty('order-events');
  });

  test('should map topics to DLQ topics correctly', () => {
    expect(DLQ_CONFIG.topics['order-events']).toBe('order-events-dlq');
    expect(DLQ_CONFIG.topics['inventory-events']).toBe('inventory-events-dlq');
    expect(DLQ_CONFIG.topics['payment-events']).toBe('payment-events-dlq');
    expect(DLQ_CONFIG.topics['shipping-events']).toBe('shipping-events-dlq');
  });
});
