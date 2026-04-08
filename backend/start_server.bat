@echo off
echo ============================================
echo   PDF Конвертер - Запуск сервера
echo ============================================
echo.

if not exist "C:\poppler\Library\bin\pdftoppm.exe" (
    echo ВНИМАНИЕ: Poppler не найден!
    echo Запустите install_poppler.bat для установки
    echo.
    echo Нажмите любую клавишу для продолжения (сервер может не работать без Poppler)...
    pause >nul
)

echo Запуск Flask сервера на http://localhost:5000
echo.
python app.py
