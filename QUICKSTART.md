# 🚀 Quick Start Guide

## Installation (Choose One Method)

### Method 1: Automated Setup (Recommended)
```powershell
.\setup.ps1
```

### Method 2: Manual Setup
```powershell
# Install all dependencies
npm run install-all

# Create backend environment file
cd backend
Copy-Item .env.example .env
cd ..
```

### Method 3: Step by Step
```powershell
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
cd backend && Copy-Item .env.example .env && cd ..
```

## Running the Application

### Development Mode (Recommended)
```powershell
npm run dev
```
Opens:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Separate Terminals
```powershell
# Terminal 1 - Frontend
npm run dev:frontend

# Terminal 2 - Backend  
npm run dev:backend
```

## Prerequisites

✅ **Required:**
- Node.js v18+ ([Download](https://nodejs.org/))
- MongoDB ([Download](https://www.mongodb.com/try/download/community))

⚠️ **Optional (for full event processing):**
- Apache Kafka ([Download](https://kafka.apache.org/downloads))

## Project Overview

### What's Included

#### Frontend (React + Vite + Tailwind)
- ✅ Dashboard with real-time statistics
- ✅ Order creation form
- ✅ Event timeline viewer
- ✅ Responsive design

#### Backend (Node.js + Express + MongoDB)
- ✅ RESTful API
- ✅ Event sourcing with MongoDB
- ✅ Kafka integration (optional)
- ✅ Microservices architecture

#### Microservices
- ✅ Inventory Service
- ✅ Payment Service  
- ✅ Shipping Service

### Folder Structure
```
Full Stack Project React/
├── frontend/          # React app
├── backend/           # Node.js API + Services
├── README.md          # Full documentation
├── SETUP.md           # Detailed setup guide
├── STRUCTURE.md       # File structure details
└── package.json       # Root scripts
```

## Testing the App

1. Start the application: `npm run dev`
2. Open http://localhost:3000
3. Click "Create Order"
4. Fill in the form:
   - Customer ID: `CUST-001`
   - Product ID: `PROD-001`
   - Quantity: `2`
   - Price: `29.99`
5. Submit and view the order timeline!

## Available Commands

```powershell
# Setup
npm run install-all        # Install all dependencies
.\setup.ps1               # Automated setup

# Development
npm run dev               # Run frontend + backend
npm run dev:frontend      # Run frontend only
npm run dev:backend       # Run backend only

# Production
npm run build:frontend    # Build frontend
npm run start:backend     # Start backend

# Microservices (requires Kafka)
cd backend
npm run inventory-service
npm run payment-service
npm run shipping-service
```

## API Endpoints

```
POST   /api/orders              # Create order
GET    /api/orders              # Get all orders
GET    /api/orders/stats        # Get statistics
GET    /api/orders/:id          # Get order details
GET    /api/orders/:id/events   # Get order events
PATCH  /api/orders/:id/status   # Update status
GET    /api/health              # Health check
```

## Common Issues

### "Cannot connect to MongoDB"
```powershell
# Start MongoDB
mongod
```

### "Port already in use"
- Change `PORT` in `backend/.env`
- Change port in `frontend/vite.config.js`

### "Kafka connection failed"
- App works without Kafka (with limited features)
- Install Kafka for full event processing
- See `SETUP.md` for Kafka setup

## Documentation Files

- **`README.md`** - Complete documentation
- **`SETUP.md`** - Detailed setup instructions
- **`STRUCTURE.md`** - File structure explanation
- **`QUICKSTART.md`** - This file

## Technology Stack

**Frontend:**
- React 18
- Vite 5
- Tailwind CSS 3
- React Router DOM
- Axios
- Lucide Icons

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- KafkaJS (optional)
- Winston Logger
- JWT Auth

## Next Steps

1. ✅ Run setup script
2. ✅ Start MongoDB
3. ✅ Run `npm run dev`
4. ✅ Test the application
5. 🚀 (Optional) Install Kafka
6. 🎨 Customize and extend

## Need Help?

- Check `README.md` for full documentation
- See `SETUP.md` for troubleshooting
- Review `STRUCTURE.md` for code organization

---

**Happy Coding! 🎉**

Built with ❤️ using React, Node.js, MongoDB, and Kafka
