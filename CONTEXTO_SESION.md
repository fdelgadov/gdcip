# Contexto de sesión - 19/05/2026

## Proyecto
- **pisw2024-deportiva-cip** — Gestión deportiva
- **Backend:** Java 21 + Spring Boot 3.3.0 + MySQL 8
- **Frontend:** Angular 16.2.x

## Stack de autenticación
- **JWT + Refresh Token** con refresh rotation
- Access token: 7 min, en memoria (`auth.service.ts`)
- Refresh token: UUID, BD + cookie httpOnly `path=/api/auth`, SameSite=Strict, 7 días
- Auth0, Google OAuth2 y Facebook login también integrados

## Estado de las tareas (19/05/2026)

| Tarea | Estado |
|---|---|
| Logout endpoint (`POST /api/auth/logout`) | ✅ Implementado |
| SecurityConfig CORS (`withCredentials`) | ✅ Correcto |
| Path cookie: `generateRefreshCookie` → `/api/auth` | ✅ Corregido |
| Path cookie: `clearRefreshCookie` → `/api/auth` | ✅ Corregido (ambos iguales) |
| `UsuarioService.login()` / `UsuarioController.login()` | ✅ Comentados |
| Usar campo `refRevoked` | ❌ Pendiente |
| JWT secret hardcodeado y débil | ❌ Pendiente |
| Organización de layouts (navbar + sidebar contextual + child routes) | 🔄 En progreso |
| **AuthGuard con JWT (solo JWT)** | ✅ Implementado — verifica `isLoggedIn()` de AuthService |
| **NavbarComponent + SidebarComponent con estilos (estilo user-login)** | ✅ Implementado |
| **AppLayoutComponent (navbar + sidebar + router-outlet)** | ✅ Creado |
| **Rutas hijas de /home (AppLayout, AuthGuard)** | ✅ Implementado — campeonatos, equipos, jugadores |
| **Persistencia de sesión JWT** | 🔄 En progreso — actualmente con localSorage, pendiente migrar a memoria + refresh cookie |

## Flujo de sesión JWT (decisión final)
- **Access token (7 min)** → debe vivir en **MEMORIA** (volátil, JS), NO en localStorage
- **Refresh token (7 días)** → cookie httpOnly, rota con cada refresh
- Al recargar (F5): memoria se pierde, PERO la cookie httpOnly sobrevive → recuperar sesión con POST /refresh al iniciar la app
- Actualmente en localStorage (opción B), pendiente: (1) quitar localStorage, (2) recuperar sesión con /refresh al arrancar

## Plan pendiente siguiente sesión

### A. Seguridad de sesión JWT
1. ✅ AuthGuard verifica solo JWT (`isLoggedIn()`)
2. Quitar `localStorage` del `auth.service.ts` (volver a memoria)
3. Agregar recuperación de sesión al iniciar la app con POST /refresh (cookie httpOnly)
4. (Opcional) Agregar flag `secure` a las cookies + considerar CSRF (SameSite=Strict ya cubre)
5. Backend: puede quedar access token en cookie httpOnly (Enfoque A) o memoria (Enfoque B). Decidido: Enfoque B (memoria) por simplicidad

### B. Completar organización de layouts
- Crear/verificar NavbarComponent (ya tiene estilos)
- SidebarComponent (ya tiene estilos + items)
- Refactorizar Menu1/Menu2 para eliminar sus sidebars duplicated HTML
- Decidir opción de rutas (A rutas individuales / B wrappers / C híbrida)

### C. Pendientes de seguridad backend
- Usar campo `refRevoked` en la BD
- Mover JWT secret a `application.properties` / variable de entorno

### D. Notas de aprendizaje
- `httpOnly` → XSS; `secure` → sniffing; `sameSite` → CSRF
- Memoria + refresh cookie = flujo clásico JWT (Google usa httpOnly + Secure, no localStorage)  

## Temas discutidos

### 1. Logout endpoint ✅
- `AuthController.java` — endpoint `POST /api/auth/logout`
- `RefreshTokenService.java` — método `deleteByToken()`
- `JwtUtil.java` — método `clearRefreshCookie()`
- `auth.service.ts` — llama al endpoint, limpia estado local fuera del subscribe (fire-and-forget)

### 2. withCredentials: true
- Necesario para cookies httpOnly cross-origin
- Backend ya responde con `Access-Control-Allow-Credentials: true` y orígenes específicos

### 3. Riesgos identificados
- ~~Bug: `clearRefreshCookie` path distinto~~ ✅ Ya corregido, ambos son `/api/auth`
- JWT secret hardcodeado y débil (`SECRETTTSECRETTTSECRETTTSECRETTT`) — pendiente
- `refRevoked` existe en la entidad pero nunca se verifica — pendiente
- Access token stateless: no se puede revocar antes de expirar (7 min)

### 4. Organización de interfaces (frontend) — En progreso
- Menu1: sidebar admin + contenido condicional con flags booleanos
- Menu2: sidebar de campeonato + contenido condicional
- Decisión: navbar global fijo + sidebar contextual (cambia según ruta)
- Archivos creados: `SidebarComponent`, `SidebarItem` (interfaz), `ADMIN_SIDEBAR` y `CHAMPIONSHIP_SIDEBAR` (constantes)
- `AppLayoutComponent` creado (usa navbar + sidebar + router-outlet)
- Pendiente: crear `NavbarComponent`
- Pendiente: refactorizar rutas (separar públicas de protegidas con AppLayout como padre)
- Opciones para rutas: (A) rutas individuales por sección, (B) Menu1/Menu2 como wrappers sin sidebar, (C) híbrida

### 5. Notas adicionales
- `finalize` vs fire-and-forget: en logout se optó por limpiar estado local fuera del subscribe
- Para que la cookie se envíe al logout, el path debe ser `/api/auth` (no `/api/auth/refresh`)
