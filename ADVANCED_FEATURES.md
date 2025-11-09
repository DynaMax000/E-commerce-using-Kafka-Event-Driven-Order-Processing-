# Advanced Features Documentation

## Overview of Enhancements

This document covers the advanced features added to make the event-driven order processing system production-ready.

---

## 1. Dead Letter Queue (DLQ) Implementation

### What is DLQ?
A Dead Letter Queue captures failed events after multiple retry attempts, preventing event loss and allowing manual investigation.

### Location
- **File**: `backend/src/kafka/dlqHandler.js`

### Features
✅ **Automatic Retry** with exponential backoff (1s, 5s, 15s)
✅ **Max Retry Limit**: 3 attempts before sending to DLQ
✅ **DLQ Topics**: Separate topics for each service
✅ **Error Tracking**: Stores error messages and stack traces
✅ **Retry Statistics**: Monitor pending retries

### Configuration
```javascript
{
  maxRetries: 3,
  retryDelays: [1000, 5000, 15000], // ms
  topics: {
    'order-events': 'order-events-dlq',
    'inventory-events': 'inventory-events-dlq',
    'payment-events': 'payment-events-dlq',
    'shipping-events': 'shipping-events-dlq'
  }
}
```

### Usage Example
```javascript
import { processWithRetry } from './kafka/dlqHandler.js';

await processWithRetry(
  eventId,
  async () => {
    // Your processing logic
    await processEvent(data);
  },
  {
    topic: 'order-events',
    event: eventData
  }
);
```

### DLQ Message Format
```json
{
  "eventId": "abc-123",
  "orderId": "order-456",
  "eventType": "OrderCreated",
  "payload": { ... },
  "dlq": {
    "originalTopic": "order-events",
    "error": "Connection timeout",
    "stack": "Error: Connection timeout...",
    "timestamp": "2025-11-07T10:30:00Z",
    "retries": 3
  }
}
```

---

## 2. Saga Pattern & Orchestration

### What is Saga?
Saga pattern manages distributed transactions with compensation (rollback) for failures.

### Location
- **File**: `backend/src/kafka/sagaOrchestrator.js`

### Features
✅ **Step-by-Step Execution**: Sequential saga steps
✅ **Automatic Compensation**: Rollback on failure
✅ **Status Tracking**: Monitor saga progress
✅ **Multiple Saga Management**: Handle concurrent orders

### Saga Lifecycle
```
1. Create Saga
2. Add Steps (execute + compensate functions)
3. Execute
4. On Failure → Compensate in reverse order
5. Complete or Failed status
```

### Usage Example
```javascript
import { OrderSaga } from './kafka/sagaOrchestrator.js';

const saga = new OrderSaga(orderId);

// Step 1: Reserve Inventory
saga.addStep(
  'inventory',
  async () => await reserveInventory(orderId, items),
  async () => await releaseInventory(orderId, items)
);

// Step 2: Authorize Payment
saga.addStep(
  'payment',
  async () => await authorizePayment(orderId, amount),
  async () => await refundPayment(orderId, amount)
);

// Step 3: Create Shipment
saga.addStep(
  'shipping',
  async () => await createShipment(orderId),
  async () => await cancelShipment(orderId)
);

// Execute saga
const result = await saga.execute();
```

### Saga Status Response
```json
{
  "orderId": "order-123",
  "status": "COMPLETED",
  "currentStep": 2,
  "steps": [
    {
      "name": "inventory",
      "status": "COMPLETED"
    },
    {
      "name": "payment",
      "status": "COMPLETED"
    }
  ]
}
```

---

## 3. WebSocket Real-time Updates

### What is WebSocket?
Bi-directional communication for instant order updates without polling.

### Location
- **Backend**: `backend/src/config/websocket.js`
- **Frontend**: `frontend/src/services/websocket.js`

### Features
✅ **Real-time Event Push**: Instant notifications
✅ **Order Subscription**: Subscribe to specific orders
✅ **Auto-reconnect**: Resilient connection handling
✅ **Fallback Polling**: Works even if WebSocket fails
✅ **Connection Status**: Visual indicator

### Backend Implementation
```javascript
import { initWebSocketServer, broadcastOrderUpdate } from './config/websocket.js';

// Initialize on server start
initWebSocketServer(httpServer);

// Broadcast updates
broadcastOrderUpdate(orderId, event);
```

### Frontend Implementation
```javascript
import { wsClient } from './services/websocket';

// Connect
wsClient.connect('ws://localhost:5000/ws');

// Subscribe to order
wsClient.subscribe(orderId);

// Listen for updates
wsClient.on('order-update', (data) => {
  console.log('New event:', data.event);
  updateOrderTimeline(data.event);
});

// Cleanup
wsClient.unsubscribe();
wsClient.disconnect();
```

### WebSocket Message Types
```javascript
// Connected
{ type: 'connected', message: 'Connection established' }

// Subscribed
{ type: 'subscribed', orderId: 'abc-123' }

// Order Update
{
  type: 'order-update',
  orderId: 'abc-123',
  event: {
    eventType: 'InventoryReserved',
    timestamp: '2025-11-07T10:30:00Z',
    payload: { ... }
  }
}

// Ping/Pong (heartbeat)
{ type: 'ping' }
{ type: 'pong' }
```

---

## 4. Testing Suite

### Location
- **Tests**: `backend/tests/`

### Test Types
1. **Unit Tests**: Test individual functions
2. **Integration Tests**: Test API endpoints
3. **Saga Tests**: Test saga orchestration
4. **DLQ Tests**: Test retry logic

### Running Tests
```powershell
# Run all tests
cd backend
npm test

# Watch mode (re-run on changes)
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Files
- `saga.test.js` - Saga orchestrator tests
- `dlq.test.js` - Dead letter queue tests
- `integration.test.js` - API endpoint tests

### Example Test
```javascript
test('should create order successfully', async () => {
  const response = await request(app)
    .post('/api/orders')
    .send({
      customerId: 'CUST-001',
      items: [{ productId: 'PROD-001', quantity: 1, price: 10 }]
    })
    .expect(201);

  expect(response.body).toHaveProperty('orderId');
});
```

---

## 5. Enhanced Retry Logic

### Features
✅ **Exponential Backoff**: Delays increase with each retry
✅ **Configurable Attempts**: Customize max retries
✅ **Retry Statistics**: Monitor retry status
✅ **Automatic DLQ**: Failed events sent to DLQ

### Retry Delays
- **Attempt 1**: 1 second
- **Attempt 2**: 5 seconds
- **Attempt 3**: 15 seconds
- **After 3**: Send to DLQ

### Monitoring Retries
```javascript
import { getRetryStats } from './kafka/dlqHandler.js';

const stats = getRetryStats();
console.log(stats);
// {
//   pendingRetries: 2,
//   items: [
//     {
//       eventId: 'event-123',
//       attempts: 1,
//       lastError: 'Connection timeout',
//       lastAttempt: '2025-11-07T10:30:00Z'
//     }
//   ]
// }
```

---

## 6. Complete Event Flow with All Features

```
1. Order Created
   ↓
2. Kafka Event Published
   ↓
3. Inventory Service (with DLQ + Retry)
   ├─ Success → Inventory Reserved
   └─ Failure → Retry (3x) → DLQ
   ↓
4. WebSocket Broadcast → Frontend Update
   ↓
5. Payment Service (with Saga)
   ├─ Success → Payment Authorized
   └─ Failure → Compensate (Release Inventory)
   ↓
6. Shipping Service
   ├─ Success → Order Shipped → Completed
   └─ Failure → Compensate (Refund + Release)
```

---

## API Endpoints for Manual Operations

### Retry Failed Event
```http
POST /api/retry/:eventId
```

### View DLQ Messages
```http
GET /api/dlq?topic=order-events
```

### Get Saga Status
```http
GET /api/saga/:orderId
```

### WebSocket Stats
```http
GET /api/websocket/stats
```

### Retry Statistics
```http
GET /api/retry/stats
```

---

## Production Considerations

### 1. DLQ Monitoring
- Set up alerts for DLQ messages
- Regular DLQ inspection and replay
- Log analysis for failure patterns

### 2. WebSocket Scaling
- Use Redis for multi-instance coordination
- Load balancer with sticky sessions
- Implement heartbeat monitoring

### 3. Saga State Management
- Store saga state in database (not in-memory)
- Implement saga recovery on restart
- Add saga timeout handling

### 4. Testing
- Add chaos engineering tests
- Load testing for concurrent orders
- Failure injection tests

---

## Configuration

### Environment Variables
```env
# DLQ Configuration
DLQ_MAX_RETRIES=3
DLQ_RETRY_DELAYS=1000,5000,15000

# WebSocket Configuration
WS_PORT=5000
WS_PATH=/ws

# Saga Configuration
SAGA_TIMEOUT=300000

# Testing
TEST_MONGODB_URI=mongodb://localhost:27017/test-orders
```

---

## Summary

✅ **DLQ**: Event failure handling with retries
✅ **Saga**: Distributed transaction management
✅ **WebSocket**: Real-time updates
✅ **Tests**: Comprehensive test coverage
✅ **Retry Logic**: Intelligent exponential backoff

Your system now has production-grade reliability and observability! 🚀
