# Implementation Plan: Gestión de acceso

**Branch**: `003-gestion-acceso` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Emisión y cierre de sesiones (HU-15 a HU-19): login con usuario o correo, bloqueo de 15 minutos tras 3 fallos consecutivos, registro de cada intento con dispositivo, recuperación y restablecimiento de contraseña con enlace de un solo uso (30 min), logout que revoca el JWT en el servidor y bitácora de accesos consultable.

## Technical Context

Node.js 20+, Express 5, mysql2, jsonwebtoken (con `jti`), bcryptjs, nodemailer (o consola si no hay SMTP), `node:crypto` para tokens aleatorios y SHA-256. Pruebas Jest + Supertest; el correo se espía con `jest.spyOn(notificador, 'enviar')`.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I. Spec manda | HU-15..19, FR-001..009, RN-06 en código, mensajes y pruebas | ✅ |
| II. POO en capas | `models/Acceso.js`, `services/auth.service.js`, `controllers/auth.controller.js`, `routes/auth.routes.js` | ✅ |
| III. Seguridad | JWT 8 h con revocación; bcrypt; límite de intentos; mensaje genérico en login y recuperación; solo el hash del token de recuperación se guarda | ✅ |
| IV. Integridad | Cambios mínimos documentados en `CAMBIOS.md`; restablecer en transacción con `FOR UPDATE` sobre el token | ✅ |
| V. Frontend | «Recordar mi usuario» (FR-004) es del frontend (localStorage, nunca la contraseña); pantallas diferidas | ⚠️ diferido |
| VI. Pruebas | `tests/acceso.test.js`, un `describe` por HU; RN-06 con caso de bloqueo y de reinicio | ✅ |
| VII. Simplicidad | Sin dependencias nuevas | ✅ |

## Decisiones (research)

| # | Decisión | Motivo |
|---|---|---|
| D1 | Bloqueo con `usuarios.intentos_fallidos` y `usuarios.bloqueado_hasta`; el tercer fallo responde 401 y activa el bloqueo; los intentos siguientes (aun con clave correcta) responden 409 con la hora de desbloqueo | RN-06 / HU-15 esc. 3 («cuando intento de nuevo, veo que está bloqueada»). 409 = regla de negocio en la constitución |
| D2 | Un acierto reinicia el contador | «consecutivos» |
| D3 | Clave correcta pero cuenta o rol inactivo → 403 «La cuenta o su rol están inactivos…» | FR-001 / SC-001; solo se informa tras validar la clave |
| D4 | Logout guarda el `jti` del token en `tokens_revocados`; `autenticar` rechaza (401) un `jti` revocado. Otras sesiones del usuario siguen vigentes | FR-008 «el token se invalida en el servidor» |
| D5 | Token de recuperación aleatorio de 32 bytes; en BD solo su SHA-256. Pedir un enlace nuevo invalida los anteriores | FR-005, RN-06, seguridad |
| D6 | Enlace `APP_URL/restablecer.html?token=…` (nueva variable `APP_URL`) | El frontend abre la pantalla «Restablecer contraseña» |
| D7 | Enlace vencido o usado → 409 «El enlace expiró o ya fue usado» | HU-17 esc. 2 |
| D8 | `tipo_dispositivo` se deriva del User-Agent (`movil`, `tableta`, `escritorio`, `desconocido`) | FR-003 |
| D9 | Recuperación y restablecimiento también se registran en `accesos` (`recuperar_password`, `restablecer_password`), valores que ya tenía el ENUM | Trazabilidad |
| D10 | `GET /auth/sesion` devuelve el usuario del token y sus permisos | El frontend arma el menú según permisos (constitución V) |
| D11 | Pantalla inicial por rol: Administrador → `tablero`, Personal de ingreso → `ingreso`, Cliente → `portal-cliente`, otros → `tablero` | FR-001 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Tabla `tokens_revocados` | FR-008 exige invalidar el token en el servidor | Esperar a que expire no cumple la spec; una versión por usuario cerraría todas sus sesiones |
