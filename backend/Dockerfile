FROM python:3.11-slim

# Установка Poppler для работы с PDF
RUN apt-get update && apt-get install -y \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Установка Python зависимостей
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt gunicorn

# Копирование кода приложения
COPY . .

# Создание директорий для файлов
RUN mkdir -p uploads outputs

EXPOSE 5000

# Запуск через gunicorn для production
CMD ["gunicorn", "--workers", "3", "--bind", "0.0.0.0:5000", "--timeout", "120", "app:app"]
