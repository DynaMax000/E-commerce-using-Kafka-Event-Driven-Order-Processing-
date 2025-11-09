@echo off
echo ========================================
echo Stopping Kafka
echo ========================================
echo.

docker-compose down

echo.
echo Kafka stopped successfully!
echo.
pause
