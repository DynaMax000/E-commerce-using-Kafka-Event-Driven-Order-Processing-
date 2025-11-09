# Event-Driven Order Processing - Setup Guide

## Quick Setup (Recommended)

### Step 1: Install All Dependencies

From the root directory, run ONE of these commands:

**Option A - Install everything at once:**
```powershell
npm run install-all
```

**Option B - Install manually:**
```powershell
# Root
npm install

# Frontend
cd frontend
npm install
cd ..

# Backend
cd backend
npm install
cd ..
```

### Step 2: Setup Backend Environment

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` and update MongoDB connection if needed:
```env
MONGODB_URI=mongodb://localhost:27017/event-driven-orders
```

### Step 3: Start MongoDB

Make sure MongoDB is running on your system:
```powershell
# If MongoDB is installed as a service, it should be running
# Otherwise start it with:
mongod
```

### Step 4: Run the Application

**Development Mode (Frontend + Backend together):**
```powershell
npm run dev
```

This will start:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

**OR run separately:**

Terminal 1 - Frontend:
```powershell
npm run dev:frontend
```

Terminal 2 - Backend:
```powershell
npm run dev:backend
```

## 🎉 You're Ready!

Open your browser to http://localhost:3000 and start creating orders!

## Optional: Kafka Setup (For Full Event Processing)

The system works WITHOUT Kafka, but for the complete event-driven experience:

### Windows Kafka Setup

1. **Download Kafka:**
   - Visit: https://kafka.apache.org/downloads
   - Download latest binary (e.g., kafka_2.13-3.6.0.tgz)
   - Extract to `C:\kafka`

2. **Start Zookeeper:**
   ```powershell
   cd C:\kafka
   .\bin\windows\zookeeper-server-start.bat .\config\zookeeper.properties
   ```

3. **Start Kafka (new terminal):**
   ```powershell
   cd C:\kafka
   .\bin\windows\kafka-server-start.bat .\config\server.properties
   ```

4. **Run Microservices (each in separate terminal):**
   ```powershell
   # Terminal 3
   cd backend
   npm run inventory-service

   # Terminal 4
   cd backend
   npm run payment-service

   # Terminal 5
   cd backend
   npm run shipping-service
   ```

## Project URLs

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health:** http://localhost:5000/api/health

## Testing the Application

1. Go to http://localhost:3000
2. Click "Create Order"
3. Fill in:
   - Customer ID: `CUST-001`
   - Product ID: `PROD-001`, Quantity: `2`, Price: `29.99`
4. Click "Create Order"
5. View the order timeline to see events

## Common Commands

```powershell
# Install dependencies
npm run install-all

# Development (both frontend + backend)
npm run dev

# Frontend only
npm run dev:frontend

# Backend only
npm run dev:backend

# Build frontend for production
npm run build:frontend

# Start backend in production
npm run start:backend
```

## Troubleshooting

### "MongoDB connection failed"
- Ensure MongoDB is installed and running
- Check `MONGODB_URI` in `backend/.env`

### "Port 3000 already in use"
- Change port in `frontend/vite.config.js`
- Or stop the process using port 3000

### "Port 5000 already in use"
- Change `PORT` in `backend/.env`
- Or stop the process using port 5000

### Kafka not connecting
- The app works without Kafka
- Microservices won't process events automatically
- Install Kafka for full event-driven functionality

## Next Steps

1. ✅ Create your first order
2. ✅ View the dashboard and statistics
3. ✅ Check order timeline and events
4. 🚀 Install Kafka for full microservices experience
5. 🎨 Customize the UI with Tailwind CSS
6. 📊 Add more features and services

Happy coding! 🎉
