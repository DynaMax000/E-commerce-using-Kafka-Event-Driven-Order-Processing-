import { logger } from '../config/logger.js';

// Saga state machine
export class OrderSaga {
  constructor(orderId) {
    this.orderId = orderId;
    this.steps = [];
    this.currentStep = 0;
    this.status = 'PENDING';
    this.compensations = [];
  }

  // Add a saga step
  addStep(name, executeFn, compensateFn) {
    this.steps.push({
      name,
      execute: executeFn,
      compensate: compensateFn,
      status: 'PENDING'
    });
  }

  // Execute saga
  async execute() {
    logger.info(`Starting saga for order: ${this.orderId}`);
    
    try {
      for (let i = 0; i < this.steps.length; i++) {
        const step = this.steps[i];
        this.currentStep = i;
        
        logger.info(`Executing saga step: ${step.name}`);
        step.status = 'EXECUTING';
        
        try {
          await step.execute();
          step.status = 'COMPLETED';
          logger.info(`Saga step completed: ${step.name}`);
        } catch (error) {
          logger.error(`Saga step failed: ${step.name}`, error);
          step.status = 'FAILED';
          step.error = error.message;
          
          // Trigger compensation
          await this.compensate();
          throw new Error(`Saga failed at step: ${step.name}`);
        }
      }
      
      this.status = 'COMPLETED';
      logger.info(`Saga completed successfully for order: ${this.orderId}`);
      return { success: true };
      
    } catch (error) {
      this.status = 'FAILED';
      logger.error(`Saga failed for order: ${this.orderId}`, error);
      return { success: false, error: error.message };
    }
  }

  // Compensate (rollback) completed steps
  async compensate() {
    logger.info(`Starting compensation for order: ${this.orderId}`);
    
    // Compensate in reverse order
    for (let i = this.currentStep - 1; i >= 0; i--) {
      const step = this.steps[i];
      
      if (step.status === 'COMPLETED' && step.compensate) {
        try {
          logger.info(`Compensating step: ${step.name}`);
          await step.compensate();
          step.status = 'COMPENSATED';
        } catch (error) {
          logger.error(`Compensation failed for step: ${step.name}`, error);
          step.status = 'COMPENSATION_FAILED';
        }
      }
    }
    
    logger.info(`Compensation completed for order: ${this.orderId}`);
  }

  // Get saga status
  getStatus() {
    return {
      orderId: this.orderId,
      status: this.status,
      currentStep: this.currentStep,
      steps: this.steps.map(step => ({
        name: step.name,
        status: step.status,
        error: step.error
      }))
    };
  }
}

// Saga orchestrator - manages all active sagas
class SagaOrchestrator {
  constructor() {
    this.sagas = new Map();
  }

  createSaga(orderId) {
    const saga = new OrderSaga(orderId);
    this.sagas.set(orderId, saga);
    return saga;
  }

  getSaga(orderId) {
    return this.sagas.get(orderId);
  }

  removeSaga(orderId) {
    this.sagas.delete(orderId);
  }

  getActiveSagas() {
    return Array.from(this.sagas.entries()).map(([orderId, saga]) => ({
      orderId,
      status: saga.getStatus()
    }));
  }
}

export const sagaOrchestrator = new SagaOrchestrator();
