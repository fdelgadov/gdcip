# Utiliza una imagen de base de Node.js v20.14.0
FROM node:20.14.0-alpine as build

# Establece el directorio de trabajo
WORKDIR /app

# Copia los archivos de package.json y package-lock.json
COPY package*.json ./

# Instala las dependencias
RUN npm install

# Copia el resto de los archivos de la aplicación Angular
COPY . .

# Construye la aplicación Angular
RUN npm run build --prod

# Utiliza una imagen de base de Nginx para servir la aplicación Angular
FROM nginx:alpine

# Copia los archivos generados en la fase de construcción al directorio de Nginx
COPY --from=build /app/dist/gd_cip_fe /usr/share/nginx/html

# Expone el puerto en el que Nginx sirve la aplicación Angular
EXPOSE 80

# Comando para iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]
