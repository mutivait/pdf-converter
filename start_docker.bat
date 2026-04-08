@echo off
echo ============================================
echo   PDF Converter - Docker Launch Script
echo ============================================
echo.

docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker не установлен. Установите Docker Desktop: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

docker compose version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Compose не найден. Убедитесь, что Docker Desktop установлен.
    pause
    exit /b 1
)

echo [*] Запуск PDF Converter через Docker Compose...
echo.

if not exist .env (
    echo [*] Создание .env файла из .env.example...
    copy .env.example .env >nul
)

docker compose up -d --build

if errorlevel 1 (
    echo.
    echo [ERROR] Ошибка при запуске контейнеров.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   PDF Converter запущен!
echo   Откройте: http://localhost
echo ============================================
echo.
echo Для остановки: docker compose down
echo Для просмотра логов: docker compose logs -f
echo.
pause
