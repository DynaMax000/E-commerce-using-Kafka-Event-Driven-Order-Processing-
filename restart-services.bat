@echo off
echo ========================================
echo Restarting All Microservices
echo ========================================
echo.
echo This will start 3 services in separate windows:
echo 1. Inventory Service
echo 2. Payment Service  
echo 3. Shipping Service
echo.
echo Press Ctrl+C in each window to stop the services
echo ========================================
echo.

cd backend

start "Inventory Service" cmd /k "npm run inventory-service"
timeout /t 2 /nobreak >nul

start "Payment Service" cmd /k "npm run payment-service"
timeout /t 2 /nobreak >nul

start "Shipping Service" cmd /k "npm run shipping-service"

echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Check the 3 new windows for service logs
echo.
pause
