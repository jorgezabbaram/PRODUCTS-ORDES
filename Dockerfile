FROM node:18-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Instalar dependencias de desarrollo para el build
RUN npm install --save-dev @nestjs/cli typescript

# Copiar código fuente
COPY . .

# Crear directorio uploads
RUN mkdir -p uploads

# Construir la aplicación
RUN npm run build

# Verificar que el archivo main.js existe
RUN ls -la dist/

EXPOSE 3000

CMD ["node", "dist/main.js"]