# Imagen base de Node.js
FROM node:20-alpine

# Establecer directorio de trabajo
WORKDIR /app

# Instalar dependencias necesarias para algunos paquetes nativos o librerías
RUN apk add --no-cache python3 make g++ 

# Copiar archivos de definición de paquetes
COPY package.json package-lock.json* ./

# Instalar dependencias
RUN npm install --production

# Copiar el resto del código del backend
COPY . .

# Exponer el puerto del backend (el que usas en .env)
EXPOSE 5000

# Comando para iniciar el servidor
CMD ["node", "server.js"]
