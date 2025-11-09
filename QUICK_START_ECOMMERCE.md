# 🚀 Quick Setup Guide - E-Commerce Platform

## ⚡ 3-Minute Setup

### Step 1: Install Dependencies

```powershell
# Backend
cd backend
npm install

# Frontend  
cd ../frontend
npm install
```

### Step 2: Seed Database

```powershell
# Make sure MongoDB is running, then:
cd backend
npm run seed
```

**Output:**
```
✅ Database seeded successfully!
📦 12 products added
👥 2 users added

Login credentials:
Admin: admin@ecommerce.com / admin123
Customer: demo@example.com / demo123
```

### Step 3: Start Application

**Terminal 1 (Backend):**
```powershell
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm run dev
```

**Terminal 3 (Microservices - Optional):**
```powershell
cd backend
npm run inventory-service
```

### Step 4: Open Application

Visit: **http://localhost:3000**

## 🎯 First Steps

1. **Browse Products** - Home page shows product catalog
2. **Login** - Use demo account: `demo@example.com` / `demo123`
3. **Add to Cart** - Click cart icon on any product
4. **Checkout** - Click cart icon → Checkout
5. **Track Order** - View real-time updates on order page

## 🛍️ Quick Shopping Test

```
1. Go to http://localhost:3000
2. Click on any product (e.g., "Wireless Bluetooth Headphones")
3. Click "Add to Cart"
4. Click cart icon (top right)
5. Click "Proceed to Checkout"
6. Login with: demo@example.com / demo123
7. Select address and payment method
8. Click "Place Order"
9. Watch real-time order updates! ✨
```

## 🔧 What's Running?

### Backend (Port 5000)
- REST API for products, auth, cart, orders
- WebSocket server for real-time updates
- MongoDB for data persistence
- Event-driven microservices

### Frontend (Port 3000)
- React app with product catalog
- Shopping cart and checkout
- User authentication
- Real-time order tracking

## 📊 Sample Data

### Products (12 items)
- Electronics: Headphones, Smart Watch, Keyboard, Mouse, Charger
- Clothing: T-Shirt
- Sports: Running Shoes, Yoga Mat
- Books: Cookbook
- Home & Garden: Coffee Maker, Indoor Plants
- Other: Laptop Backpack

### Users (2 accounts)
- **Admin**: `admin@ecommerce.com` / `admin123`
  - Can manage products
  - View all orders
  
- **Customer**: `demo@example.com` / `demo123`
  - Can shop and place orders
  - Has saved address

## 🎨 Key Features to Try

### 1. Product Browsing
- ✅ Filter by category
- ✅ Search products
- ✅ Sort by price/rating
- ✅ View product details

### 2. Shopping Cart
- ✅ Add/remove items
- ✅ Update quantities
- ✅ Persistent cart

### 3. Checkout
- ✅ Address selection
- ✅ Payment method choice
- ✅ Order summary

### 4. Order Tracking
- ✅ Real-time status updates
- ✅ Event timeline
- ✅ WebSocket live updates

### 5. Event-Driven Pipeline
- ✅ Inventory reservation
- ✅ Payment processing
- ✅ Shipping creation
- ✅ Failure handling (DLQ + Saga)

## 🚨 Troubleshooting

### "MongoDB connection failed"
```powershell
# Check if MongoDB is running
mongosh

# If not, start it
net start MongoDB
```

### "Port 5000 already in use"
```powershell
# Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### "Cannot find module"
```powershell
# Reinstall dependencies
npm install
```

### Cart not persisting
- Guest users: Cart stored in localStorage
- Logged-in users: Cart stored in database
- Cart syncs automatically on login

## 📱 Mobile Responsive

The entire application is mobile-responsive:
- Product grid adapts to screen size
- Navigation collapses on mobile
- Touch-friendly buttons and controls

## 🔄 Integration Points

### Existing Order Pipeline
The new e-commerce features integrate seamlessly with your existing event-driven order processing pipeline:

```
Checkout → createOrder API → Kafka Events → Microservices → WebSocket Updates
```

All your existing features still work:
- `/dashboard` - Order management
- `/create-order` - Manual order creation
- `/order/:orderId` - Order timeline

## 📚 Next Steps

1. ✅ **Test Shopping Flow** - Place a test order
2. ✅ **View Order Updates** - Watch real-time tracking
3. ✅ **Try Admin Account** - Manage products
4. 🔜 **Add Payment Gateway** - Integrate Stripe/PayPal
5. 🔜 **Deploy to Production** - Set up hosting

## 🎉 You're All Set!

Your full-stack e-commerce platform with event-driven order processing is ready!

**What you have:**
- ✅ Complete product catalog
- ✅ User authentication
- ✅ Shopping cart
- ✅ Secure checkout
- ✅ Real-time order tracking
- ✅ Event-driven microservices
- ✅ Saga pattern for compensation
- ✅ DLQ for retry logic
- ✅ WebSocket for live updates

**Happy coding! 🚀**
