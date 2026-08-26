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
| Organización de layouts (navbar + sidebar contextual + child routes) | 🔄 En progreso — Sidebar, SidebarItem y AppLayout creados, falta Navbar y rutas |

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
