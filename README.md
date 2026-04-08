# PDF Converter

Веб-приложение для конвертации PDF файлов в изображения различных форматов (JPEG, PNG, WEBP, BMP, TIFF).

## Возможности

- 🖼️ Конвертация PDF в JPEG, PNG, WEBP, BMP, TIFF
- 🎚️ Настройка DPI (качества) от 50 до 400
- 📁 Drag & Drop загрузка файлов
- 📦 Автоматическая упаковка в ZIP при многостраничном PDF
- ⚡ Быстрая конвертация
- 🐳 Docker-поддержка для быстрого развертывания

---

## Быстрый старт (Docker)

Самый простой способ запуска — через Docker Compose:

```bash
# Клонирование репозитория
git clone https://github.com/YOUR_USERNAME/pdf-converter.git
cd pdf-converter

# Запуск
docker compose up -d

# Приложение будет доступно на http://localhost
```

Для остановки:

```bash
docker compose down
```

### Настройка порта

По умолчанию приложение доступно на порту 80. Для изменения создайте файл `.env`:

```bash
cp .env.example .env
```

Отредактируйте `.env` и укажите нужный порт:

```env
HTTP_PORT=8080
```

---

## Установка

### Вариант 1: Docker (рекомендуется)

> Требуется: [Docker](https://docs.docker.com/get-docker/) и [Docker Compose](https://docs.docker.com/compose/install/)

#### Linux / macOS

```bash
git clone https://github.com/YOUR_USERNAME/pdf-converter.git
cd pdf-converter
chmod +x start_docker.sh
./start_docker.sh
```

#### Windows

```cmd
git clone https://github.com/YOUR_USERNAME/pdf-converter.git
cd pdf-converter
start_docker.bat
```

#### Ручная сборка и запуск

```bash
docker compose build
docker compose up -d
```

#### Просмотр логов

```bash
docker compose logs -f
```

#### Остановка

```bash
docker compose down
```

#### Очистка (образы и volumes)

```bash
docker compose down -v --rmi all
```

---

### Вариант 2: Локальная установка (разработка)

#### Требования

- Python 3.8+
- Node.js 14+
- Poppler (для обработки PDF)

#### 1. Poppler

**Windows:**
1. Скачайте Poppler с [GitHub releases](https://github.com/oschwartz10612/poppler-windows/releases/)
2. Распакуйте архив (например, в `C:\poppler`)
3. Приложение автоматически найдет `C:\poppler\Library\bin`

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install poppler-utils
```

**macOS:**
```bash
brew install poppler
```

#### 2. Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Или используйте `start_server.bat` для автоматического запуска на Windows.

Сервер запустится на `http://localhost:5000`

#### 3. Frontend

```bash
cd frontend
npm install
npm start
```

Или используйте `start_app.bat` для автоматического запуска на Windows.

Приложение откроется на `http://localhost:3000`

> **Примечание:** При локальном запуске frontend на порту 3000 необходимо настроить CORS или проксирование API запросов на backend (порт 5000). В текущей конфигурации `App.js` использует `http://localhost:5000/api`.

---

### Вариант 3: Установка на VPS (Ubuntu/Debian)

### Шаг 1. Подготовка сервера

```bash
ssh user@your-server-ip
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv nginx poppler-utils git
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### Шаг 2. Клонирование проекта

```bash
cd /var/www
sudo git clone https://github.com/YOUR_USERNAME/pdf-converter.git pdf-converter
sudo chown -R $USER:$USER /var/www/pdf-converter
cd /var/www/pdf-converter
```

### Шаг 3. Настройка Backend

```bash
cd /var/www/pdf-converter/backend
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
pip install gunicorn
```

### Шаг 4. Настройка Frontend

```bash
cd /var/www/pdf-converter/frontend
npm install
npm run build
```

### Шаг 5. Настройка Nginx

```bash
sudo nano /etc/nginx/sites-available/pdf-converter
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /var/www/pdf-converter/frontend/build;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 100M;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/pdf-converter /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Шаг 6. Запуск Backend через systemd

```bash
sudo nano /etc/systemd/system/pdf-converter.service
```

```ini
[Unit]
Description=PDF Converter Backend Service
After=network.target

[Service]
Type=exec
User=www-data
Group=www-data
WorkingDirectory=/var/www/pdf-converter/backend
Environment="PATH=/var/www/pdf-converter/backend/venv/bin"
ExecStart=/var/www/pdf-converter/backend/venv/bin/gunicorn \
    --workers 3 \
    --bind 127.0.0.1:5000 \
    --timeout 120 \
    app:app

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable pdf-converter
sudo systemctl start pdf-converter
sudo systemctl status pdf-converter
```

### Шаг 7. Настройка HTTPS (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Использование

1. Откройте `http://localhost` (или ваш домен) в браузере
2. Перетащите PDF файл в зону загрузки или выберите файл
3. Выберите формат изображения (JPEG, PNG, WEBP, BMP, TIFF)
4. Настройте DPI (чем выше, тем лучше качество)
5. Нажмите "Конвертировать"
6. Файл автоматически скачается (или ZIP архив для многостраничных PDF)

---

## Структура проекта

```
pdf-converter/
├── backend/
│   ├── app.py                 # Flask сервер
│   ├── requirements.txt       # Python зависимости
│   ├── Dockerfile             # Backend контейнер
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── App.js             # Основной компонент
│   │   ├── App.css            # Стили
│   │   └── index.js           # Точка входа
│   ├── public/
│   │   └── index.html         # HTML шаблон
│   ├── package.json           # Node.js зависимости
│   ├── nginx.conf             # Nginx конфигурация для frontend
│   ├── Dockerfile             # Frontend контейнер
│   └── .dockerignore
├── docker-compose.yml         # Оркестрация контейнеров
├── .env.example               # Пример переменных окружения
├── .gitignore
├── start_docker.bat           # Скрипт запуска (Windows)
├── start_docker.sh            # Скрипт запуска (Linux/macOS)
└── README.md
```

---

## API Endpoints

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/formats` | Получить список поддерживаемых форматов |
| POST | `/api/convert` | Конвертировать PDF в изображение |

### Параметры конвертации

- `file` - PDF файл (multipart/form-data)
- `format` - Формат вывода (jpeg, png, webp, bmp, tiff)
- `dpi` - Разрешение (50-400, по умолчанию 200)

### Пример запроса

```bash
curl -X POST http://localhost/api/convert \
  -F "file=@document.pdf" \
  -F "format=png" \
  -F "dpi=300" \
  --output result.png
```

---

## Docker Compose конфигурация

Проект использует multi-stage build и состоит из двух сервисов:

- **backend** — Flask + Gunicorn + Poppler (порт 5000, внутренний)
- **frontend** — React (собранный) + Nginx (порт 80, публичный)

Nginx проксирует запросы `/api/` на backend автоматически.

### Volumes

Данные сохраняются в Docker volumes:
- `uploads_data` — загруженные PDF файлы
- `outputs_data` — сконвертированные изображения

---

## Разработка

### Запуск frontend в режиме разработки с проксированием API

Добавьте в `frontend/package.json`:

```json
"proxy": "http://localhost:5000"
```

Или настройте `API_URL` в `frontend/src/App.js` на адрес вашего backend.

---

## Устранение неполадок

### Backend не запускается в Docker

```bash
docker compose logs backend
```

### Frontend не подключается к API

Убедитесь, что оба контейнера запущены:

```bash
docker compose ps
```

### Ошибка Poppler на Windows (локальный запуск)

Убедитесь, что Poppler установлен в `C:\poppler\Library\bin`.

---

## Лицензия

MIT
