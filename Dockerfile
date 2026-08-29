# ---- Etapa 1: Construcción ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copiamos package.json
COPY package.json ./

# Instalamos dependencias
RUN npm install --legacy-peer-deps

# Copiamos el resto del código
COPY . .

# Compilamos la aplicación de React/Vite
RUN npm run build

# ---- Etapa 2: Producción con Nginx ----
FROM nginx:alpine

# Limpiar Nginx default public folder
RUN rm -rf /usr/share/nginx/html/*

# Copiar el build compilado desde la Etapa 1
COPY --from=builder /app/dist /usr/share/nginx/html

# Crear configuración de Nginx personalizada para Single Page Apps (React)
RUN echo 'server { \
    listen 80; \
    server_name _; \
    root /usr/share/nginx/html; \
    index index.html; \
    \
    location /api/ { \
        proxy_pass http://nicaspot_backend:5000/api/; \
        proxy_set_header Host $host; \
        proxy_set_header X-Real-IP $remote_addr; \
    } \
    \
    location /socket.io/ { \
        proxy_pass http://nicaspot_backend:5000/socket.io/; \
        proxy_http_version 1.1; \
        proxy_set_header Upgrade $http_upgrade; \
        proxy_set_header Connection "upgrade"; \
        proxy_set_header Host $host; \
        proxy_set_header X-Real-IP $remote_addr; \
    } \
    \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Exponemos el puerto 80
EXPOSE 80

# Iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]
