# Utiliza una imagen de base de Java
FROM eclipse-temurin:21-jdk-alpine

# Establece el directorio de trabajo
# WORKDIR /app

# Variables de entorno
#ENV DB_URL jdbc:mysql://awseb-e-fwb22mknjs-stack-awsebrdsdatabase-xfkg35jaym7t.c10q8uekklih.us-east-1.rds.amazonaws.com:3306/gd-cip
#ENV DB_USER_NAME root
#ENV DB_PASSWORD Pronombres999$

# Copia el archivo JAR generado por Maven/Gradle al contenedor
COPY ./target/gd_cip_be-0.0.1-SNAPSHOT.jar app.jar

# Expone el puerto en el que la aplicación Spring Boot escucha
# EXPOSE 8081

# Comando para ejecutar la aplicación Spring Boot
ENTRYPOINT ["java", "-jar", "app.jar"]
