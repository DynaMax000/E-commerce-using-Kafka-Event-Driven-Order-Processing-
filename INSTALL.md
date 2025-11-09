# Installation Instructions

## Step 1: Install Dependencies

Run these commands in PowerShell from the project root:

```powershell
# Navigate to your project
cd "c:\users\laves\Desktop\Full Stack Project React"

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

## Step 2: Setup Environment

```powershell
# Create backend .env file
cd backend
Copy-Item .env.example .env
cd ..
```

## Step 3: Install MongoDB

If you don't have MongoDB installed:
1. Download from: https://www.mongodb.com/try/download/community
2. Install and start MongoDB service

## Step 4: Run the Application

```powershell
# Make sure you're in the project root
cd "c:\users\laves\Desktop\Full Stack Project React"

# Start both frontend and backend
npm run dev
```

This will start:
- Frontend on http://localhost:3000
- Backend on http://localhost:5000

## Optional: Setup Kafka

You already have Kafka at `d:\Kafka\kafka-4.1.0-src\`

To use the full event-driven features:

### 1. Format Kafka Storage (first time only):
```powershell
cd d:\Kafka\kafka-4.1.0-src
.\bin\windows\kafka-storage.bat format -t $(New-Guid) -c .\config\server.properties
```

### 2. Start Kafka:
```powershell
cd d:\Kafka\kafka-4.1.0-src
.\bin\windows\kafka-server-start.bat .\config\server.properties
```

### 3. Run Microservices (separate terminals):
```powershell
# Terminal 1 - Inventory Service
cd "c:\users\laves\Desktop\Full Stack Project React\backend"
npm run inventory-service

# Terminal 2 - Payment Service
cd "c:\users\laves\Desktop\Full Stack Project React\backend"
npm run payment-service

# Terminal 3 - Shipping Service
cd "c:\users\laves\Desktop\Full Stack Project React\backend"
npm run shipping-service
```

## Troubleshooting

### "npm: command not found"
- Install Node.js from: https://nodejs.org/

### VS Code warnings about @tailwind
- These will disappear after running `npm install` in the frontend folder
- Or they're just warnings and won't affect functionality

### Port already in use
- Change PORT in backend/.env
- Or kill the process using the port

## Verify Everything Works

After running `npm run dev`, you should see:
- Frontend: "Server running at http://localhost:3000"
- Backend: "Server running on port 5000"

Open http://localhost:3000 in your browser!
