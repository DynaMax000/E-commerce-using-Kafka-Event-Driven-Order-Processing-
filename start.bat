@echo off
echo ========================================
echo Starting Event-Driven Order System
echo ========================================
echo.

echo Checking MongoDB...
sc query MongoDB | find "RUNNING" >nul
if %errorlevel% == 0 (
    echo [OK] MongoDB is running
) else (
    echo [WARNING] MongoDB service not running
    echo Attempting to start MongoDB...
    net start MongoDB 2>nul
    if %errorlevel% == 0 (
        echo [OK] MongoDB started
    ) else (
        echo [ERROR] Could not start MongoDB
        echo Please install MongoDB from: https://www.mongodb.com/try/download/community
        echo.
        echo The app will still start but order creation will fail.
        pause
    )
)

echo.
echo Starting application...
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.

npm run dev
