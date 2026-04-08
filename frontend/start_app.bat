@echo off
echo ============================================
echo   PDF Конвертер - Запуск frontend
echo ============================================
echo.

if not exist "node_modules" (
    echo Установка зависимостей...
    call npm install
)

echo Запуск React приложения на http://localhost:3000
echo.
npm start
