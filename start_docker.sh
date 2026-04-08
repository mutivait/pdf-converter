#!/bin/bash
echo "============================================"
echo "  PDF Converter - Docker Launch Script"
echo "============================================"
echo ""

if ! command -v docker &> /dev/null; then
    echo "[ERROR] Docker не установлен."
    echo "Установите Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! docker compose version &> /dev/null; then
    echo "[ERROR] Docker Compose не найден."
    exit 1
fi

echo "[*] Запуск PDF Converter через Docker Compose..."
echo ""

if [ ! -f .env ]; then
    echo "[*] Создание .env файла из .env.example..."
    cp .env.example .env
fi

docker compose up -d --build

if [ $? -ne 0 ]; then
    echo ""
    echo "[ERROR] Ошибка при запуске контейнеров."
    exit 1
fi

echo ""
echo "============================================"
echo "  PDF Converter запущен!"
echo "  Откройте: http://localhost"
echo "============================================"
echo ""
echo "Для остановки: docker compose down"
echo "Для просмотра логов: docker compose logs -f"
echo ""
