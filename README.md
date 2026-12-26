# Gestión Deportiva CIP

Plataforma web integral para la administración, programación y seguimiento de disciplinas, delegaciones y campeonatos deportivos en el Colegio de Ingenieros del Perú (CIP).

## Badges

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.0-green?logo=springboot)
![Angular](https://img.shields.io/badge/Angular-16-red?logo=angular)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## Descripción

El sistema **Gestión Deportiva CIP** proporciona una solución desacoplada y escalable para gestionar eventos deportivos institucionales. Su arquitectura separa un cliente de aplicación de página única (SPA) de una API RESTful con persistencia relacional y control de acceso seguro.

### Principales características

- **Administración deportiva**: Configuración de campeonatos, disciplinas, categorías deportivas y sedes de juego.
- **Delegaciones y participantes**: Registro y control de fichas de jugadores, delegados y planillas oficiales.
- **Competencia y fixture**: Generación y programación de encuentros, carga de resultados y cómputo de tablas de posiciones.
- **Seguridad y autenticación**: Arquitectura basada en Spring Security, hashing de credenciales con BCrypt, emisión de JSON Web Tokens (JWT) de corta vigencia y persistencia de sesiones en base de datos con control de revocación.

## Arquitectura general

El sistema sigue una arquitectura **desacoplada de cliente-servidor** con un backend monolítico modular y persistencia relacional:

![Arquitectura general](docs/img/arch.svg)

### Componentes

- **Cliente web (Angular 16)**: SPA que gestiona la navegación, el estado de sesión en memoria y las vistas de campeonatos, equipos, jugadores, partidos y clasificación. Se comunica con el backend mediante peticiones HTTP/JSON y envía el access token en `Authorization: Bearer`.
- **API REST (Spring Boot 3.3 / Java 21)**: expone los recursos bajo `/api/*`, organizados en capas:
  - **Controladores**: contrato HTTP, validación y mapeo DTO.
  - **Servicios**: reglas de negocio y transacciones (competencia, fixture/resultados, clasificación, usuarios y sesiones).
  - **Entidades y repositorios (JPA)**: modelo de dominio y acceso a datos.
- **Persistencia (MySQL 8)**: fuente de verdad para entidades deportivas, usuarios, sesiones y auditoría de autenticación.
- **Almacenamiento de archivos**: recursos subidos por el backend (`gd_cip_be/uploads`).

### Seguridad y sesión

- **Spring Security** con autenticación stateless mediante **JWT de corta vigencia** (7 min) y autorización por roles (`@PreAuthorize`).
- **Refresh token opaco** en cookie `httpOnly` (`path=/api/auth`), persistido **hasheado** en base de datos con control de expiración inactiva/absoluta y revocación; permite renovar el access token y cerrar sesión de forma efectiva.
- **Auditoría** de eventos de autenticación (login, refresh, logout) asociada a la sesión, IP y User-Agent.

## Visuales

### Campeonatos
![Panel de campeonatos](docs/img/panel-campeonatos.png)

### Jugadores
![Panel de jugadores](docs/img/panel-jugadores.png)

### Equipos
![Panel de equipos](docs/img/panel-equipos.png)

### Edición de partidos (voley)
> Esta característica puede estar no operativa debido a cambios recientes

![Edición de partidos (voley)](docs/img/editar-resultado-voley.png)


### Tabla de clasificación y partidos (voley)
> Esta característica puede estar no operativa debido a cambios recientes

![Tabla de clasificación y partidos (voley)](docs/img/tabla-partidos-clasificacion-voley.png)

### Vista de fase eliminatoria (voley)
> Esta característica puede estar no operativa debido a cambios recientes

![Fase eliminatoria (voley)](docs/img/vista-eliminatorias-voley.png)

### Edición de partidos (fútbol)
> Esta característica puede estar no operativa debido a cambios recientes

![Edición de partidos (fútbol)](docs/img/editar-resultado-futbol.png)


### Tabla de clasificación y partidos (fútbol)
> Esta característica puede estar no operativa debido a cambios recientes

![Tabla de clasificación y partidos (fútbol)](docs/img/tabla-partidos-clasificacion-futbol.png)

### Vista de fase eliminatoria (fútbol)
> Esta característica puede estar no operativa debido a cambios recientes

![Fase eliminatoria (fútbol)](docs/img/vista-eliminatorias-futbol.png)

## Instalación

### Requisitos previos

- **Java Development Kit (JDK)**: Versión 21 o superior.
- **Apache Maven**: Versión 3.9 o superior.
- **Node.js**: Versión 18 LTS.
- **npm**: Versión 9 o superior.
- **MySQL Server**: Versión 8.0 o superior.

### 1. Configuración de la base de datos

Cree la base de datos en su instancia local de MySQL:

```sql
CREATE DATABASE gd_cip_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Revise y ajuste la conexión en `gd_cip_be/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/gd-cip
```

Revise y ajuste las credenciales de conexión y clave privada en `gd_cip_be/secrets.properties`:

```properties
app.jwt.secret=tu_clave_de_32_caracteres

spring.datasource.username=tu_usuario
spring.datasource.password=tu_contraseña
```

### 2. Configuración y ejecución del Backend (`gd_cip_be`)

Acceda al directorio del backend e inicie el servidor de desarrollo:

```bash
cd gd_cip_be
mvn clean install
mvn spring-boot:run
```

El servicio estará disponible en `http://localhost:8080`.

### 3. Configuración y ejecución del Frontend (`gd_cip_fe`)

Desde la raíz del proyecto, acceda al directorio del frontend e instale las dependencias:

```bash
cd gd_cip_fe
npm install
ng serve
```

La aplicación web estará disponible en `http://localhost:4200`.

## Uso

1. Acceda con su navegador a `http://localhost:4200`.
2. Para interactuar con los servicios REST, la API expone endpoints bajo el prefijo `/api`:
   - `POST /api/auth/register`: Registro de nuevos usuarios.
   - `POST /api/auth/login`: Autenticación y obtención de tokens de acceso (`accessToken`) y sesión.
   - `POST /api/auth/refresh`: Renovación del token de acceso mediante la sesión activa.
   - `POST /api/auth/logout`: Revocación inmediata de la sesión actual.
   - `GET /api/...`: Endpoints de consulta y gestión de entidades deportivas.

## Soporte

Para reportar incidencias técnicas, errores o solicitar nuevas funcionalidades, utilice el rastreador de incidentes en GitLab:

- [GitLab Issues Tracker](https://gitlab.com/frego100/pisw2024-deportiva-cip/-/issues)

## Roadmap

- [x] **F0** — Secret y configuración
- [x] **F1** — Manejo de errores del backend
- [x] **F2** — Autorización real (roles)
- [x] **F3** — Modelo de sesiones
- [x] **F4** — Claims del access token
- [x] **F5** — Auditoría de eventos
- [x] **F6** — Flujo sin rotación
- [x] **F6.5** — Reestructuración a JWT único y endpoints administrativos
- [x] **F7** — Frontend y guardas de navegación
- [ ] **F8** — Step-up autenticación
- [ ] **F9** — Interfaz de usuario para gestión de sesiones y auditoría

## Autores y agradecimientos

- **Equipo de Desarrollo**: Proyecto desarrollado en el marco del sistema deportivo institucional.
- **Agradecimientos**: Al Colegio de Ingenieros del Perú (CIP) por los requerimientos y el contexto funcional de aplicación.

## Licencia

Este proyecto se encuentra bajo la licencia [MIT](LICENSE).

## Estado del proyecto

**Desarrollo activo**: El proyecto se encuentra en fase de consolidación técnica de los módulos de seguridad y gestión deportiva.
