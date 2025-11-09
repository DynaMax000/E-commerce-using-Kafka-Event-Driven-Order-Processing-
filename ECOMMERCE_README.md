# 🛒 Full-Stack E-Commerce Platform with Event-Driven Order Processing

A complete e-commerce website built with React (Vite), Node.js, MongoDB, and Kafka. Features product catalog, shopping cart, user authentication, and an event-driven order processing pipeline with real-time updates.

## 📸 Features

### 🛍️ **E-Commerce Features**
- **Product Catalog**: Browse products with filtering, sorting, and search
- **Product Details**: View detailed product information with images and ratings
- **Shopping Cart**: Add/remove items, adjust quantities, persistent cart
- **User Authentication**: Register, login, profile management
- **Checkout Process**: Secure checkout with address selection
- **Order Tracking**: Real-time order status updates via WebSocket

### ⚡ **Event-Driven Architecture**
- **Microservices**: Order, Inventory, Payment, Shipping services
- **Kafka Integration**: Event streaming for service communication
- **Saga Pattern**: Distributed transaction management with compensation
- **Dead Letter Queue**: Retry logic with exponential backoff
- **Real-Time Updates**: WebSocket for live order tracking
- **Event Sourcing**: Complete order history and audit trail

## 🏗️ Tech Stack

### Frontend
- **React 18** with Vite 5 for fast development
- **Tailwind CSS 3** for modern UI design
- **React Router DOM** for navigation
- **Axios** for API calls
- **Context API** for state management (Auth & Cart)
- **Lucide React** for icons

### Backend
- **Node.js** with Express 4.18
- **MongoDB** with Mongoose 8.0
- **KafkaJS 2.2.4** for event streaming (optional)
- **JWT** for authentication
- **bcryptjs** for password hashing
- **WebSocket (ws 8.16)** for real-time communication
- **Winston** for logging
- **Jest** for testing

## 📁 Project Structure

```
Full Stack Project React/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ProductList.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── OrderForm.jsx
│   │   │   └── OrderTimeline.jsx
│   │   ├── context/         # State management
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── services/        # API services
│   │   │   └── websocket.js
│   │   ├── App.jsx          # Main app component
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   └── package.json
│
├── backend/                 # Node.js backend
│   ├── src/
│   │   ├── models/          # MongoDB schemas
│   │   │   ├── Product.js
│   │   │   ├── User.js
│   │   │   ├── Order.js
│   │   │   └── Event.js
│   │   ├── controllers/     # Request handlers
│   │   │   ├── productController.js
│   │   │   ├── authController.js
│   │   │   ├── cartController.js
│   │   │   └── orderController.js
│   │   ├── routes/          # API routes
│   │   │   ├── productRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── cartRoutes.js
│   │   │   └── orderRoutes.js
│   │   ├── middleware/      # Express middleware
│   │   │   └── auth.js
│   │   ├── services/        # Microservices
│   │   │   ├── inventoryService.js
│   │   │   ├── paymentService.js
│   │   │   └── shippingService.js
│   │   ├── kafka/           # Kafka configuration
│   │   │   ├── kafkaConfig.js
│   │   │   ├── dlqHandler.js
│   │   │   └── sagaOrchestrator.js
│   │   ├── config/          # App configuration
│   │   │   ├── logger.js
│   │   │   └── websocket.js
│   │   ├── tests/           # Test suites
│   │   ├── server.js        # Main server file
│   │   └── seed.js          # Database seeding
│   └── package.json
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (v6 or higher)
- **Kafka** (optional, for event streaming)

### 1. Clone and Install

```powershell
# Navigate to project directory
cd "c:\users\laves\Desktop\Full Stack Project React"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Setup Database

Make sure MongoDB is running:

```powershell
# Check if MongoDB is running
mongod --version

# If not installed, download from: https://www.mongodb.com/try/download/community
```

### 3. Seed Sample Data

```powershell
# From backend directory
cd backend
npm run seed
```

This will create:
- **12 sample products** across various categories
- **2 demo users**:
  - Admin: `admin@ecommerce.com` / `admin123`
  - Customer: `demo@example.com` / `demo123`

### 4. Start Services

Open **3 terminal windows**:

**Terminal 1 - Backend API:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

**Terminal 3 - Microservices (optional):**
```powershell
cd backend
npm run inventory-service
# Open more terminals for payment-service and shipping-service
```

### 5. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🎯 Key Workflows

### 1. Shopping Flow

```
Browse Products → View Details → Add to Cart → Checkout → Place Order → Track Order
```

1. **Browse**: Filter products by category, price, search terms
2. **Add to Cart**: Click cart icon or "Add to Cart" button
3. **Checkout**: Review cart, select address, choose payment method
4. **Track**: Real-time order updates via WebSocket

### 2. Order Processing Pipeline

```
Order Created → Inventory Reserved → Payment Authorized → Shipping Created → Order Completed
```

**Event Flow:**
1. Customer places order via checkout
2. **Order Service** creates order and publishes `OrderCreated` event
3. **Inventory Service** reserves items, publishes `InventoryReserved`
4. **Payment Service** processes payment, publishes `PaymentAuthorized`
5. **Shipping Service** creates shipment, publishes `ShippingCreated`
6. **WebSocket** broadcasts real-time updates to frontend
7. Order status updated to `COMPLETED`

**Failure Handling:**
- **Saga Compensation**: If payment fails, inventory is released
- **DLQ Retry**: Failed events retry 3 times (1s, 5s, 15s delays)
- **Event Sourcing**: All events logged for audit trail

## 🔐 API Endpoints

### Authentication
```
POST   /api/auth/register     - Register new user
POST   /api/auth/login        - Login user
GET    /api/auth/profile      - Get user profile (auth required)
PUT    /api/auth/profile      - Update profile (auth required)
POST   /api/auth/addresses    - Add address (auth required)
PUT    /api/auth/addresses/:id - Update address (auth required)
DELETE /api/auth/addresses/:id - Delete address (auth required)
```

### Products
```
GET    /api/products                - Get all products (with filters)
GET    /api/products/featured       - Get featured products
GET    /api/products/categories     - Get all categories
GET    /api/products/:productId     - Get product details
POST   /api/products                - Create product (admin only)
PUT    /api/products/:productId     - Update product (admin only)
PATCH  /api/products/:productId/stock - Update stock (admin only)
```

### Cart & Wishlist
```
GET    /api/cart              - Get user cart (auth required)
POST   /api/cart              - Add item to cart (auth required)
PUT    /api/cart/:productId   - Update item quantity (auth required)
DELETE /api/cart/:productId   - Remove item from cart (auth required)
DELETE /api/cart              - Clear cart (auth required)
GET    /api/wishlist          - Get wishlist (auth required)
POST   /api/wishlist          - Add to wishlist (auth required)
DELETE /api/wishlist/:productId - Remove from wishlist (auth required)
```

### Orders
```
POST   /api/orders            - Create order (auth required)
GET    /api/orders            - Get all orders (auth required)
GET    /api/orders/:orderId   - Get order details
GET    /api/orders/:orderId/events - Get order events
GET    /api/orders/stats      - Get order statistics
PATCH  /api/orders/:orderId/status - Update order status
```

## 📊 Database Models

### Product Schema
```javascript
{
  productId: String (unique),
  name: String,
  description: String,
  price: Number,
  category: String,
  images: [String],
  stock: Number,
  sku: String,
  brand: String,
  rating: { average: Number, count: Number },
  tags: [String],
  isActive: Boolean,
  isFeatured: Boolean
}
```

### User Schema
```javascript
{
  userId: String (unique),
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  phone: String,
  addresses: [{ street, city, state, zipCode, country }],
  cart: [{ productId, quantity }],
  wishlist: [String],
  role: String (customer/admin)
}
```

### Order Schema
```javascript
{
  orderId: String (unique),
  customerId: String,
  items: [{ productId, productName, quantity, price }],
  totalAmount: Number,
  status: String (PENDING/PROCESSING/COMPLETED/FAILED),
  shippingAddress: Object,
  paymentMethod: String
}
```

## 🧪 Testing

```powershell
# Run all tests
cd backend
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

**Test Suites:**
- `saga.test.js` - Saga orchestration tests
- `dlq.test.js` - Dead Letter Queue tests
- `integration.test.js` - API integration tests

## 🔧 Configuration

### Environment Variables (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/event-driven-orders

# JWT
JWT_SECRET=your-secret-key-change-in-production

# Kafka (optional)
KAFKA_BROKERS=localhost:9092
```

## 🎨 Frontend Features

### Authentication Context
- JWT token management
- Auto-login from localStorage
- Profile updates
- Protected routes

### Cart Context
- Persistent cart (localStorage for guests, DB for authenticated users)
- Real-time cart count
- Sync on login

### WebSocket Client
- Auto-reconnection (max 5 attempts)
- Fallback to polling if WebSocket fails
- Order update subscriptions

## 🚨 Common Issues & Solutions

### MongoDB Connection Failed
```powershell
# Check if MongoDB is running
mongosh

# Start MongoDB service
net start MongoDB
```

### Port Already in Use
```powershell
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Kafka Not Available
- The system works WITHOUT Kafka (graceful degradation)
- Events will log to console instead of Kafka
- Full functionality maintained

## 📝 Development Tips

### Adding New Products
Use the seed script or admin API:
```powershell
npm run seed
```

### Viewing Logs
```powershell
# Backend logs
cd backend/logs
cat combined.log
cat error.log
```

### Testing Order Pipeline
1. Create account or use demo account
2. Add products to cart
3. Proceed to checkout
4. Place order
5. View real-time updates on order timeline

## 🔄 Integration with Existing Pipeline

The checkout process seamlessly integrates with the existing event-driven order pipeline:

1. **Cart → Order Transformation**: Cart items converted to order items
2. **Event Publishing**: Order creation triggers Kafka events
3. **Microservice Processing**: Inventory, Payment, Shipping services react
4. **Real-Time Updates**: WebSocket broadcasts order status changes
5. **Error Handling**: DLQ and Saga handle failures gracefully

## 📚 Additional Resources

- [ByteXL Assignment Requirements](./BYTEEXL_REQUIREMENTS.md)
- [Advanced Features Documentation](./ADVANCED_FEATURES.md)
- [API Documentation](./API_DOCS.md)
- [Troubleshooting Guide](./TROUBLESHOOTING.md)

## 🙌 Demo Accounts

**Admin Account:**
- Email: `admin@ecommerce.com`
- Password: `admin123`
- Access: Full product management, order management

**Customer Account:**
- Email: `demo@example.com`
- Password: `demo123`
- Access: Shopping, cart, orders

## 📄 License

MIT License - Feel free to use for learning and projects

---

**Built with ❤️ using React, Node.js, MongoDB, and Kafka**

For questions or issues, check the troubleshooting guide or create an issue.
