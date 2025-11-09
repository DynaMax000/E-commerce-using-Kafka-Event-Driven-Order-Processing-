import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { OrderSaga, sagaOrchestrator } from '../src/kafka/sagaOrchestrator.js';

describe('Saga Orchestrator Tests', () => {
  let saga;
  const testOrderId = 'test-order-123';

  beforeAll(() => {
    saga = new OrderSaga(testOrderId);
  });

  test('should create a new saga', () => {
    expect(saga.orderId).toBe(testOrderId);
    expect(saga.status).toBe('PENDING');
    expect(saga.steps).toHaveLength(0);
  });

  test('should add saga steps', () => {
    saga.addStep(
      'inventory',
      async () => Promise.resolve(),
      async () => Promise.resolve()
    );

    expect(saga.steps).toHaveLength(1);
    expect(saga.steps[0].name).toBe('inventory');
  });

  test('should execute saga successfully', async () => {
    const testSaga = new OrderSaga('test-success');
    
    let step1Executed = false;
    let step2Executed = false;

    testSaga.addStep(
      'step1',
      async () => { step1Executed = true; },
      async () => {}
    );

    testSaga.addStep(
      'step2',
      async () => { step2Executed = true; },
      async () => {}
    );

    const result = await testSaga.execute();

    expect(result.success).toBe(true);
    expect(step1Executed).toBe(true);
    expect(step2Executed).toBe(true);
    expect(testSaga.status).toBe('COMPLETED');
  });

  test('should compensate on failure', async () => {
    const testSaga = new OrderSaga('test-failure');
    
    let step1Compensated = false;
    let step2Executed = false;

    testSaga.addStep(
      'step1',
      async () => Promise.resolve(),
      async () => { step1Compensated = true; }
    );

    testSaga.addStep(
      'step2',
      async () => { 
        step2Executed = true;
        throw new Error('Step 2 failed');
      },
      async () => {}
    );

    const result = await testSaga.execute();

    expect(result.success).toBe(false);
    expect(step2Executed).toBe(true);
    expect(step1Compensated).toBe(true);
    expect(testSaga.status).toBe('FAILED');
  });

  test('should get saga status', () => {
    const status = saga.getStatus();
    
    expect(status).toHaveProperty('orderId');
    expect(status).toHaveProperty('status');
    expect(status).toHaveProperty('steps');
    expect(status.orderId).toBe(testOrderId);
  });

  test('saga orchestrator should manage multiple sagas', () => {
    const saga1 = sagaOrchestrator.createSaga('order-1');
    const saga2 = sagaOrchestrator.createSaga('order-2');

    expect(saga1).toBeInstanceOf(OrderSaga);
    expect(saga2).toBeInstanceOf(OrderSaga);

    const retrieved = sagaOrchestrator.getSaga('order-1');
    expect(retrieved).toBe(saga1);

    sagaOrchestrator.removeSaga('order-1');
    const removed = sagaOrchestrator.getSaga('order-1');
    expect(removed).toBeUndefined();
  });
});
