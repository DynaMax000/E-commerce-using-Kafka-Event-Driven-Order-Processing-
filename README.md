# Event-Driven Order Processing System

A full-stack event-driven e-commerce order processing system built with React (Vite + Tailwind CSS) frontend and Node.js backend with Kafka for asynchronous event processing.

## 🏗️ Architecture

This project implements an event-driven microservices architecture with:

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB + Kafka
- **Event Processing**: Order → Inventory → Payment → Shipping pipeline
- **State Management**: Event sourcing with MongoDB

## 📁 Project Structure

```
Full Stack Project React/
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── OrderForm.jsx
│   │   │   └── OrderTimeline.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── backend/                  # Node.js backend
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   │   └── logger.js
│   │   ├── controllers/     # Request handlers
│   │   │   └── orderController.js
│   │   ├── kafka/           # Kafka configuration
│   │   │   └── kafkaConfig.js
│   │   ├── models/          # MongoDB models
│   │   │   ├── Order.js
│   │   │   └── Event.js
│   │   ├── routes/          # API routes
│   │   │   └── orderRoutes.js
│   │   ├── services/        # Microservices
│   │   │   ├── inventoryService.js
│   │   │   ├── paymentService.js
│   │   │   └── shippingService.js
│   │   └── server.js        # Main server file
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── package.json             # Root package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (running locally or remote connection)
- Apache Kafka (optional - see note below)

**Note**: This project can run WITHOUT Kafka for development purposes. The backend will continue to work with mock event publishing if Kafka is not available.

### Installation

1. **Install all dependencies** (from root directory):

```powershell
npm run install-all
```

Or install separately:

```powershell
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install backend dependencies
cd backend
npm install
cd ..
```

### Configuration

1. **Backend Environment Setup**:

Create a `.env` file in the `backend` directory:

```powershell
cd backend
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/event-driven-orders
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=order-processing-system
JWT_SECRET=your-super-secret-jwt-key
```

### Running the Application

#### Option 1: Run Everything Together (Recommended)

```powershell
npm run dev
```

This will start:
- Frontend (Vite dev server) on http://localhost:3000
- Backend API server on http://localhost:5000

#### Option 2: Run Separately

**Terminal 1 - Frontend**:
```powershell
npm run dev:frontend
```

**Terminal 2 - Backend API**:
```powershell
npm run dev:backend
```

**Terminal 3 - Inventory Service** (if using Kafka):
```powershell
cd backend
npm run inventory-service
```

**Terminal 4 - Payment Service** (if using Kafka):
```powershell
cd backend
npm run payment-service
```

**Terminal 5 - Shipping Service** (if using Kafka):
```powershell
cd backend
npm run shipping-service
```

### Building for Production

**Build Frontend**:
```powershell
npm run build:frontend
```

The built files will be in `frontend/dist/`

## 📋 API Endpoints

### Orders

- `POST /api/orders` - Create a new order
- `GET /api/orders` - Get all orders (with optional filters)
- `GET /api/orders/stats` - Get order statistics
- `GET /api/orders/:orderId` - Get specific order
- `GET /api/orders/:orderId/events` - Get order event history
- `PATCH /api/orders/:orderId/status` - Update order status

### Advanced Endpoints

- `GET /api/retry/stats` - Get retry statistics
- `GET /api/websocket/stats` - Get WebSocket connection stats
- `GET /api/saga/:orderId` - Get saga orchestration status
- `GET /api/dlq?topic=<topic>` - View DLQ messages

### Health Check

- `GET /api/health` - API health check

### WebSocket

- `ws://localhost:5000/ws` - WebSocket endpoint for real-time updates

## 🎯 Features

### Frontend Features

- ✅ Real-time order dashboard with statistics
- ✅ Create orders with multiple items
- ✅ View order timeline and event history
- ✅ **WebSocket live updates** (no polling needed)
- ✅ Connection status indicators
- ✅ Responsive design with Tailwind CSS
- ✅ Beautiful UI with gradient cards and icons
- ✅ Form validation and error handling

### Backend Features

- ✅ Event-driven architecture with Kafka
- ✅ Event sourcing with MongoDB
- ✅ Microservices: Order, Inventory, Payment, Shipping
- ✅ **Dead Letter Queue (DLQ)** with automatic retry
- ✅ **Saga Pattern** for distributed transactions
- ✅ **Exponential Backoff** retry logic (1s, 5s, 15s)
- ✅ **WebSocket Server** for real-time push notifications
- ✅ Idempotency and exactly-once semantics
- ✅ **Automatic Compensation** on failures
- ✅ Structured logging with Winston
- ✅ **Comprehensive Test Suite** (unit + integration)
- ✅ Graceful error handling

## 🔧 Development Without Kafka

If you don't have Kafka installed, the system will still work:

1. The backend will detect Kafka is unavailable
2. Events will be logged but not published to Kafka
3. You can still create orders and see them in the database
4. The microservices (inventory, payment, shipping) won't run automatically

To fully test the event-driven workflow, you'll need to install Kafka:

### Installing Kafka (Windows)

1. Download Kafka from https://kafka.apache.org/downloads
2. Extract to a folder (e.g., `C:\kafka`)
3. Start Zookeeper:
   ```powershell
   cd C:\kafka
   .\bin\windows\zookeeper-server-start.bat .\config\zookeeper.properties
   ```
4. Start Kafka (new terminal):
   ```powershell
   cd C:\kafka
   .\bin\windows\kafka-server-start.bat .\config\server.properties
   ```

## 📊 Event Flow

```
1. OrderCreated → Inventory Service (with DLQ + Retry)
2. InventoryReserved → Payment Service (with Saga)
3. PaymentAuthorized → Shipping Service
4. OrderShipped → OrderCompleted

(Failures trigger automatic compensation + DLQ)
(All updates broadcast via WebSocket)
```

## 🧪 Testing

```powershell
# Run all tests
cd backend
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Coverage
- ✅ Unit tests for saga orchestration
- ✅ Unit tests for DLQ retry logic
- ✅ Integration tests for API endpoints
- ✅ Order creation and validation tests

## 🛠️ Tech Stack

### Frontend
- React 18
- Vite 5
- Tailwind CSS 3
- React Router DOM
- Axios
- Lucide React (icons)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- KafkaJS
- Winston (logging)
- JWT authentication
- WebSocket support

## 📝 Sample Order Payload

```json
{
  "customerId": "CUST-12345",
  "items": [
    {
      "productId": "PROD-001",
      "quantity": 2,
      "price": 29.99
    },
    {
      "productId": "PROD-002",
      "quantity": 1,
      "price": 49.99
    }
  ]
}
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`

### Kafka Connection Error
- The system will run without Kafka but microservices won't process events
- Install and start Kafka/Zookeeper for full functionality

### Port Already in Use
- Change ports in configuration files
- Frontend: `vite.config.js`
- Backend: `.env` file

## 📄 License

MIT

## 👤 Author

Full Stack Developer

---

**Note**: This project is designed to work without Docker for easier development setup. All services can run directly on your local machine.
