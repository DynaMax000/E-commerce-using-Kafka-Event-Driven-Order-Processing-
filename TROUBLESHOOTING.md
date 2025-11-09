# Startup Checklist

## Before Running the App

### ✅ 1. Check Node.js Installation
```powershell
node --version
# Should show v18 or higher
```

### ✅ 2. Check MongoDB
```powershell
# Check if MongoDB service is running
Get-Service -Name MongoDB*

# OR check MongoDB version
mongod --version
```

**If MongoDB is not installed:**
- Download: https://www.mongodb.com/try/download/community
- Install with default settings
- Make sure "Install MongoDB as a Service" is checked

### ✅ 3. Verify Packages Installed
```powershell
cd "c:\users\laves\Desktop\Full Stack Project React"

# Check if node_modules exists
Test-Path .\node_modules
Test-Path .\frontend\node_modules
Test-Path .\backend\node_modules

# All should return "True"
```

### ✅ 4. Check .env File
```powershell
Test-Path .\backend\.env
# Should return "True"
```

---

## Running the Application

### Start Everything
```powershell
cd "c:\users\laves\Desktop\Full Stack Project React"
npm run dev
```

### What You Should See:
```
[backend] Server running on port 5000
[backend] Connected to MongoDB
[backend] Kafka initialized (or warning if not available)
[frontend] VITE ready in XXX ms
[frontend] Local: http://localhost:3000/
```

---

## Testing the App

1. **Open Browser:** http://localhost:3000
2. **Check Backend API:** http://localhost:5000/api/health
3. **Create an Order:**
   - Click "Create Order"
   - Customer ID: `CUST-001`
   - Product ID: `PROD-001`
   - Quantity: `2`
   - Price: `29.99`
   - Click Submit

---

## Troubleshooting

### MongoDB Not Running
```powershell
# Start MongoDB service
net start MongoDB
```

### Port Already in Use
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Clear and Reinstall
```powershell
# Remove all node_modules
Remove-Item -Recurse -Force node_modules, frontend\node_modules, backend\node_modules

# Reinstall
npm run install-all
```

---

## Success Indicators

✅ Terminal shows no errors
✅ Browser opens to http://localhost:3000
✅ Dashboard loads with "0" orders
✅ Can click "Create Order" button
✅ Form appears and is functional
✅ Backend API responds at http://localhost:5000/api/health

---

## If Still Not Working

1. Check terminal output for specific error messages
2. Check browser console (F12) for frontend errors
3. Verify MongoDB is running: `Get-Service MongoDB*`
4. Try running frontend and backend separately:
   ```powershell
   # Terminal 1
   cd backend
   npm run dev
   
   # Terminal 2
   cd frontend
   npm run dev
   ```

Share the error messages and I'll help fix them!
