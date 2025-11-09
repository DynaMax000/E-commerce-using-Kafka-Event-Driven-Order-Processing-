@echo off
echo ========================================
echo MongoDB Status Checker
echo ========================================
echo.

echo Checking if MongoDB service exists...
sc query MongoDB >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] MongoDB service is installed
    echo.
    echo Current status:
    sc query MongoDB | find "STATE"
    echo.
    
    sc query MongoDB | find "RUNNING" >nul
    if %errorlevel% == 0 (
        echo [OK] MongoDB is RUNNING
    ) else (
        echo [WARNING] MongoDB is NOT running
        echo.
        echo Attempting to start MongoDB...
        net start MongoDB
        if %errorlevel% == 0 (
            echo [OK] MongoDB started successfully!
        ) else (
            echo [ERROR] Failed to start MongoDB
            echo Try running this command as Administrator
        )
    )
) else (
    echo [ERROR] MongoDB service not found
    echo.
    echo MongoDB is not installed on this system.
    echo.
    echo Please download and install MongoDB from:
    echo https://www.mongodb.com/try/download/community
    echo.
    echo Installation steps:
    echo 1. Download MongoDB Community Server
    echo 2. Run the installer
    echo 3. Choose "Complete" installation
    echo 4. Check "Install MongoDB as a Service"
    echo 5. Complete the installation
)

echo.
echo ========================================
pause
