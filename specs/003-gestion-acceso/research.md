# Research: Gestión de acceso

Fase 0 de `/speckit.plan` para `specs/003-gestion-acceso`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Bloqueo con `usuarios.intentos_fallidos` y `usuarios.bloqueado_hasta`; el tercer fallo res…

- **Decision**: Bloqueo con `usuarios.intentos_fallidos` y `usuarios.bloqueado_hasta`; el tercer fallo responde 401 y activa el bloqueo; los intentos siguientes (aun con clave correcta) responden 409 con la hora de desbloqueo
- **Rationale**: RN-06 / HU-15 esc. 3 («cuando intento de nuevo, veo que está bloqueada»). 409 = regla de negocio en la constitución

## R2. Un acierto reinicia el contador

- **Decision**: Un acierto reinicia el contador
- **Rationale**: «consecutivos»

## R3. Clave correcta pero cuenta o rol inactivo → 403 «La cuenta o su rol están inactivos…»

- **Decision**: Clave correcta pero cuenta o rol inactivo → 403 «La cuenta o su rol están inactivos…»
- **Rationale**: FR-001 / SC-001; solo se informa tras validar la clave

## R4. Logout guarda el `jti` del token en `tokens_revocados`; `autenticar` rechaza (401) un `jti…

- **Decision**: Logout guarda el `jti` del token en `tokens_revocados`; `autenticar` rechaza (401) un `jti` revocado. Otras sesiones del usuario siguen vigentes
- **Rationale**: FR-008 «el token se invalida en el servidor»

## R5. Token de recuperación aleatorio de 32 bytes; en BD solo su SHA-256. Pedir un enlace nuevo …

- **Decision**: Token de recuperación aleatorio de 32 bytes; en BD solo su SHA-256. Pedir un enlace nuevo invalida los anteriores
- **Rationale**: FR-005, RN-06, seguridad

## R6. Enlace `APP_URL/restablecer.html?token=…` (nueva variable `APP_URL`)

- **Decision**: Enlace `APP_URL/restablecer.html?token=…` (nueva variable `APP_URL`)
- **Rationale**: El frontend abre la pantalla «Restablecer contraseña»

## R7. Enlace vencido o usado → 409 «El enlace expiró o ya fue usado»

- **Decision**: Enlace vencido o usado → 409 «El enlace expiró o ya fue usado»
- **Rationale**: HU-17 esc. 2

## R8. `tipo_dispositivo` se deriva del User-Agent (`movil`, `tableta`, `escritorio`, `desconocid…

- **Decision**: `tipo_dispositivo` se deriva del User-Agent (`movil`, `tableta`, `escritorio`, `desconocido`)
- **Rationale**: FR-003

## R9. Recuperación y restablecimiento también se registran en `accesos` (`recuperar_password`, `…

- **Decision**: Recuperación y restablecimiento también se registran en `accesos` (`recuperar_password`, `restablecer_password`), valores que ya tenía el ENUM
- **Rationale**: Trazabilidad

## R10. `GET /auth/sesion` devuelve el usuario del token y sus permisos

- **Decision**: `GET /auth/sesion` devuelve el usuario del token y sus permisos
- **Rationale**: El frontend arma el menú según permisos (constitución V)

## R11. Pantalla inicial por rol: Administrador → `tablero`, Personal de ingreso → `ingreso`, Clie…

- **Decision**: Pantalla inicial por rol: Administrador → `tablero`, Personal de ingreso → `ingreso`, Cliente → `portal-cliente`, otros → `tablero`
- **Rationale**: FR-001

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Tabla `tokens_revocados` | FR-008 exige invalidar el token en el servidor | Esperar a que expire no cumple la spec; una versión por usuario cerraría todas sus sesiones |
