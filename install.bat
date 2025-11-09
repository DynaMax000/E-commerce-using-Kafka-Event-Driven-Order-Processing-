@echo off
echo ========================================
echo Installing Event-Driven Order System
echo ========================================
echo.

echo Step 1/3: Installing root dependencies...
call npm install
if errorlevel 1 (
    echo Error: Failed to install root dependencies
    pause
    exit /b 1
)
echo [OK] Root dependencies installed
echo.

echo Step 2/3: Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo Error: Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Frontend dependencies installed
echo.

echo Step 3/3: Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo Error: Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)

if not exist .env (
    echo Creating .env file from example...
    copy .env.example .env
    echo [OK] Created backend\.env file
)

cd ..
echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure MongoDB is running
echo 2. Run: npm run dev
echo 3. Open: http://localhost:3000
echo.
pause
