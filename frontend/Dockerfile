# Stage 1: Сборка React приложения
FROM node:18-alpine AS build

WORKDIR /app

# Копирование зависимостей и установка
COPY package.json ./
RUN npm install --production

# Копирование исходного кода и сборка
COPY . .
RUN npm run build

# Stage 2: Serve статических файлов
FROM nginx:alpine

# Копирование собранного приложения в nginx
COPY --from=build /app/build /usr/share/nginx/html

# Копирование nginx конфигурации
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
