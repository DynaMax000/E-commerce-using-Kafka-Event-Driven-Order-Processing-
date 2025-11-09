@echo off
echo ========================================
echo Starting Full E-Commerce Platform
echo ========================================
echo.

cd backend

echo [1/4] Starting Backend API Server...
start "Backend API" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo [2/4] Starting Inventory Service...
start "Inventory Service" cmd /k "npm run inventory-service"
timeout /t 2 /nobreak >nul

echo [3/4] Starting Payment Service...
start "Payment Service" cmd /k "npm run payment-service"
timeout /t 2 /nobreak >nul

echo [4/4] Starting Shipping Service...
start "Shipping Service" cmd /k "npm run shipping-service"
timeout /t 2 /nobreak >nul

cd ..\frontend
echo.
echo [5/5] Starting Frontend...
start "Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo ✅ All services started!
echo ========================================
echo.
echo Open in browser:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:5000
echo.
echo Demo Accounts:
echo   Admin:    admin@ecommerce.com / admin123
echo   Customer: demo@example.com / demo123
echo.
echo Press any key to close this window...
pause >nul
