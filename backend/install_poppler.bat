@echo off
echo Установка Poppler для Windows...
echo.

if exist "C:\poppler" (
    echo Poppler уже установлен в C:\poppler
    echo Проверьте, что C:\poppler\Library\bin добавлен в PATH
    pause
    exit /b 0
)

echo Скачивание Poppler...
powershell -Command "& { Invoke-WebRequest -Uri 'https://github.com/oschwartz10612/poppler-windows/releases/download/v24.08.0-0/Release-24.08.0-0.zip' -OutFile 'poppler.zip' }"

if not exist "poppler.zip" (
    echo Ошибка загрузки. Пожалуйста, скачайте вручную с:
    echo https://github.com/osschwartz10612/poppler-windows/releases/
    pause
    exit /b 1
)

echo Распаковка...
powershell -Command "& { Expand-Archive -Path 'poppler.zip' -DestinationPath 'C:\' -Force }"

if exist "C:\poppler" (
    echo.
    echo Poppler успешно установлен в C:\poppler
    echo.
    echo ВАЖНО: Добавьте C:\poppler\Library\bin в системную переменную PATH:
    echo 1. Откройте "Система" ^> "Дополнительные параметры системы" ^> "Переменные среды"
    echo 2. В "Системные переменные" найдите Path ^> Изменить
    echo 3. Добавьте C:\poppler\Library\bin
    echo 4. Перезапустите терминал
    echo.
    echo Или выполните команду от администратора:
    echo setx /M PATH "%%PATH%%;C:\poppler\Library\bin"
    echo.
    del poppler.zip
) else (
    echo Ошибка установки. Попробуйте вручную распаковать в C:\poppler
)

pause
