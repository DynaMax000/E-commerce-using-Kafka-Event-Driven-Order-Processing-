# 🚀 Complete Order Flow - Demo Guide

## 📋 Prerequisites

Make sure you have:
1. ✅ MongoDB running
2. ✅ Backend server running (`npm run dev` in backend folder)
3. ✅ Frontend running (`npm run dev` in frontend folder)
4. ✅ Database seeded (`node src/seed.js` in backend folder)

## 🎯 Complete Order Processing Flow

### **Option 1: With Microservices (Full Event-Driven)**

**Terminal Setup (4 terminals needed):**

```powershell
# Terminal 1 - Backend API
cd backend
npm run dev

# Terminal 2 - Inventory Service
cd backend
npm run inventory-service

# Terminal 3 - Payment Service
cd backend
npm run payment-service

# Terminal 4 - Shipping Service
cd backend
npm run shipping-service
```

**Order Flow:**
1. Customer logs in (`demo@example.com` / `demo123`)
2. Add products to cart
3. Checkout → Order created (Status: PENDING)
4. Admin logs in (`admin@ecommerce.com` / `admin123`)
5. Admin approves order → Status: PROCESSING
6. **Automatic Processing:**
   - Inventory Service reserves items (2-3 seconds)
   - Payment Service processes payment (2-3 seconds)
   - Shipping Service creates shipment (2-3 seconds)
   - Status changes to COMPLETED
7. Customer sees real-time updates on Order Timeline

---

### **Option 2: Automatic Approval (Simplified)**

If you want orders to process automatically without admin approval, the backend can auto-approve.

**Order Flow:**
1. Customer places order → Immediately starts processing
2. All microservices run automatically
3. Order completes in ~10 seconds

---

### **Option 3: Manual Status Update (Testing)**

For quick testing without microservices:

1. Place order as customer
2. As admin, go to Dashboard
3. Click "Approve" on pending order
4. Order moves to PROCESSING
5. Manually change status via API or admin panel

---

## 🧪 Demo Walkthrough

### **As Customer (demo@example.com / demo123):**

```
Step 1: Login
→ Go to http://localhost:3000/login
→ Email: demo@example.com
→ Password: demo123

Step 2: Shop
→ Browse products
→ Add 2-3 items to cart
→ Go to cart (click cart icon)

Step 3: Checkout
→ Click "Proceed to Checkout"
→ Select default address
→ Choose payment method
→ Click "Place Order"

Step 4: Track Order
→ Automatically redirected to Order Timeline
→ See real-time status updates
→ Or go to "My Orders" to see all orders
```

### **As Admin (admin@ecommerce.com / admin123):**

```
Step 1: Login
→ Go to http://localhost:3000/login
→ Email: admin@ecommerce.com
→ Password: admin123

Step 2: View Dashboard
→ Click "Admin Dashboard"
→ See all orders from all customers

Step 3: Approve Orders
→ Find PENDING orders
→ Click "Approve" button
→ Order status changes to PROCESSING

Step 4: Monitor Processing
→ Watch as microservices process the order
→ Status updates automatically:
  • PROCESSING → Inventory Reserved
  • PROCESSING → Payment Authorized
  • PROCESSING → Shipping Created
  • COMPLETED → Order Done!

Step 5: View Order Details
→ Click "View" on any order
→ See complete timeline with all events
```

---

## 🎬 Quick Test Scenario

**5-Minute Demo:**

1. **Start Services** (3 terminals):
```powershell
# Terminal 1
cd backend
npm run dev

# Terminal 2  
cd frontend
npm run dev

# Terminal 3 (Optional - for auto-processing)
cd backend
npm run inventory-service & npm run payment-service & npm run shipping-service
```

2. **Customer Flow** (2 minutes):
   - Login as demo user
   - Add "Wireless Headphones" to cart ($199.99)
   - Add "Smart Watch" to cart ($299.99)
   - Checkout with default address
   - Note the Order ID

3. **Admin Flow** (1 minute):
   - Logout (click logout icon)
   - Login as admin
   - Go to Admin Dashboard
   - Click "Approve" on the new order

4. **Watch Magic** (30 seconds):
   - Go to "View" on the order
   - Watch real-time updates as services process
   - Status changes: PENDING → PROCESSING → COMPLETED

5. **Customer Verification** (1 minute):
   - Logout
   - Login as demo user again
   - Go to "My Orders"
   - See completed order with tracking

---

## 🔍 Real-Time Tracking

### **How WebSocket Tracking Works:**

1. **Order Timeline Page** (`/order/:orderId`)
   - Connects to WebSocket automatically
   - Subscribes to order updates
   - Shows live progress

2. **Events You'll See:**
   ```
   ✅ Order Created
   ↓ 2 seconds
   ✅ Inventory Reserved
   ↓ 2 seconds
   ✅ Payment Authorized
   ↓ 2 seconds
   ✅ Shipping Created - Order Complete!
   ```

3. **Visual Indicators:**
   - Green checkmarks for completed steps
   - Animated spinner for current step
   - Timestamps for each event

---

## 🐛 Troubleshooting

### Order Stuck in PENDING?
- Make sure admin approved the order
- Check if microservices are running
- Look at backend console for errors

### Order Stuck in PROCESSING?
- Microservices might not be running
- Start them: `npm run inventory-service` (etc.)
- Or manually update status in Dashboard

### No Real-Time Updates?
- Check WebSocket connection (look for green "Connected" badge)
- Refresh the page
- Check backend logs for WebSocket errors

---

## 💡 Tips

1. **Test Without Microservices:**
   - Orders will stay in PROCESSING
   - Admin can manually change status if needed
   - Good for testing frontend only

2. **Test With Microservices:**
   - Start all 3 services
   - Orders complete automatically
   - Full end-to-end testing

3. **Simulate Failures:**
   - Stop Payment Service → Order fails at payment
   - Stop Inventory Service → Order fails at inventory
   - See saga compensation in action

---

## 📊 What to Look For

**In Backend Console:**
```
✅ Order created: ORD-1699...
✅ Inventory reserved for order: ORD-1699...
✅ Payment authorized for order: ORD-1699...
✅ Shipping created for order: ORD-1699...
✅ Order completed: ORD-1699...
```

**In Frontend:**
- Real-time status updates on timeline
- WebSocket connection indicator
- Event list growing as processing happens

**In Database:**
- Order status changes from PENDING → PROCESSING → COMPLETED
- Event collection grows with each step
- All events have correlation IDs

---

## 🎉 Success Criteria

You know it's working when:
- ✅ Customer can place orders
- ✅ Admin can approve orders
- ✅ Orders auto-process through all steps
- ✅ Real-time updates appear without refresh
- ✅ Final status is COMPLETED
- ✅ All events logged in timeline
