@echo off
echo ========================================
echo Starting Kafka with Docker
echo ========================================
echo.

echo Checking if Docker is running...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop first.
    echo.
    pause
    exit /b 1
)

echo Docker is running. Starting Kafka...
echo.

docker-compose up -d

echo.
echo ========================================
echo Kafka Started Successfully!
echo ========================================
echo.
echo Zookeeper: localhost:2181
echo Kafka:     localhost:9092
echo.
echo To stop Kafka, run: stop-kafka.bat
echo To view logs, run: docker-compose logs -f
echo.
pause
