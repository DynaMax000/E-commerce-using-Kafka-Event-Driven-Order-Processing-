# Project Structure Overview

## Complete Folder Structure

```
Full Stack Project React/
│
├── frontend/                           # React + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx          # Main dashboard with stats
│   │   │   ├── OrderForm.jsx          # Create new orders
│   │   │   └── OrderTimeline.jsx      # Order event timeline
│   │   ├── App.jsx                    # Main app component with routing
│   │   ├── main.jsx                   # React entry point
│   │   └── index.css                  # Tailwind CSS imports
│   ├── index.html                     # HTML template
│   ├── vite.config.js                 # Vite configuration
│   ├── tailwind.config.js             # Tailwind CSS configuration
│   ├── postcss.config.js              # PostCSS configuration
│   ├── .eslintrc.cjs                  # ESLint configuration
│   └── package.json                   # Frontend dependencies
│
├── backend/                            # Node.js + Express Backend
│   ├── src/
│   │   ├── config/
│   │   │   └── logger.js              # Winston logger setup
│   │   ├── controllers/
│   │   │   └── orderController.js     # Order API handlers
│   │   ├── kafka/
│   │   │   └── kafkaConfig.js         # Kafka setup and helpers
│   │   ├── models/
│   │   │   ├── Order.js               # Order MongoDB schema
│   │   │   └── Event.js               # Event MongoDB schema
│   │   ├── routes/
│   │   │   └── orderRoutes.js         # Order API routes
│   │   ├── services/
│   │   │   ├── inventoryService.js    # Inventory microservice
│   │   │   ├── paymentService.js      # Payment microservice
│   │   │   └── shippingService.js     # Shipping microservice
│   │   ├── middleware/                # Custom middleware (empty for now)
│   │   └── server.js                  # Main Express server
│   ├── logs/                          # Log files (auto-created)
│   ├── .env.example                   # Environment template
│   ├── .env                           # Environment variables (create this)
│   ├── .gitignore                     # Git ignore file
│   └── package.json                   # Backend dependencies
│
├── .gitignore                         # Root git ignore
├── package.json                       # Root package.json
├── README.md                          # Main documentation
├── SETUP.md                           # Setup instructions
├── setup.ps1                          # PowerShell setup script
└── STRUCTURE.md                       # This file
```

## File Descriptions

### Frontend Files

#### Core Files
- **`main.jsx`**: React application entry point
- **`App.jsx`**: Root component with React Router setup
- **`index.css`**: Global styles with Tailwind directives

#### Components
- **`Dashboard.jsx`**: 
  - Displays order statistics (total, pending, completed, failed)
  - Shows recent orders table
  - Links to order timeline

- **`OrderForm.jsx`**: 
  - Create new orders form
  - Dynamic item management (add/remove)
  - Real-time total calculation

- **`OrderTimeline.jsx`**: 
  - Visual timeline of order events
  - Real-time updates via polling
  - Event details with timestamps

#### Configuration
- **`vite.config.js`**: Vite dev server and proxy setup
- **`tailwind.config.js`**: Tailwind theme customization
- **`postcss.config.js`**: PostCSS plugins
- **`.eslintrc.cjs`**: ESLint rules for React

### Backend Files

#### Main Server
- **`server.js`**: 
  - Express app setup
  - MongoDB connection
  - Kafka initialization
  - Error handling
  - Graceful shutdown

#### Configuration
- **`config/logger.js`**: Winston logger with file and console transport

#### Models
- **`Order.js`**: 
  - Order schema with versioning
  - Status tracking
  - Indexes for performance

- **`Event.js`**: 
  - Event sourcing schema
  - Correlation and causation IDs
  - Event types enumeration

#### Controllers
- **`orderController.js`**: 
  - Create order
  - Get orders (with filters)
  - Get order by ID
  - Get order events
  - Get statistics
  - Update order status

#### Routes
- **`orderRoutes.js`**: RESTful API endpoints for orders

#### Kafka
- **`kafkaConfig.js`**: 
  - Kafka client initialization
  - Producer setup
  - Topic creation
  - Event publishing helper

#### Microservices
- **`inventoryService.js`**: 
  - Listens to OrderCreated events
  - Reserves inventory
  - Publishes InventoryReserved/Failed events

- **`paymentService.js`**: 
  - Listens to InventoryReserved events
  - Processes payments
  - Publishes PaymentAuthorized/Failed events

- **`shippingService.js`**: 
  - Listens to PaymentAuthorized events
  - Creates shipments
  - Publishes OrderShipped/Failed events
  - Marks order as completed

## Key Features by File

### Event-Driven Architecture
```
server.js → orderController.js → kafkaConfig.js
                                      ↓
                     [order-events topic]
                                      ↓
                              inventoryService.js
                                      ↓
                    [inventory-events topic]
                                      ↓
                              paymentService.js
                                      ↓
                     [payment-events topic]
                                      ↓
                              shippingService.js
                                      ↓
                     [shipping-events topic]
```

### Data Flow
```
Frontend (OrderForm)
        ↓
   POST /api/orders
        ↓
   orderController.js
        ↓
   Order.save() + Event.create()
        ↓
   Kafka publishEvent()
        ↓
   Microservices process
        ↓
   Status updates → MongoDB
        ↓
   Frontend (Dashboard/Timeline)
```

## Technology Stack by File

### Frontend
- **React Components**: `.jsx` files
- **Styling**: `index.css` (Tailwind), `tailwind.config.js`
- **Build Tool**: `vite.config.js` (Vite)
- **Routing**: `App.jsx` (React Router)

### Backend
- **API Server**: `server.js` (Express)
- **Database**: `models/*.js` (Mongoose/MongoDB)
- **Event Bus**: `kafka/*.js` (KafkaJS)
- **Business Logic**: `services/*.js`, `controllers/*.js`
- **Logging**: `config/logger.js` (Winston)

## Development Workflow

1. **Start Development**:
   - Run `npm run dev` from root
   - Frontend runs on port 3000
   - Backend runs on port 5000

2. **Create Order**:
   - User fills OrderForm.jsx
   - POST to orderController.js
   - Event published to Kafka
   - Microservices process sequentially

3. **View Progress**:
   - Dashboard.jsx shows statistics
   - OrderTimeline.jsx shows event history
   - Real-time updates via polling

## Environment Setup

### Required Environment Variables (`.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/event-driven-orders
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=order-processing-system
JWT_SECRET=your-secret-key
```

## Next Steps

1. Run setup: `.\setup.ps1` or `npm run install-all`
2. Start MongoDB
3. Run application: `npm run dev`
4. (Optional) Install and start Kafka
5. (Optional) Run microservices

See `SETUP.md` for detailed instructions.
