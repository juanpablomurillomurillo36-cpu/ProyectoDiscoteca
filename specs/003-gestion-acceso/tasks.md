---
description: "Tareas de implementación — 003 Gestión de acceso"
---

# Tasks: Gestión de acceso

Rutas relativas a `BACKEND/`.

## Phase 1: Foundational

- [X] T001 Schema: `accesos.id_usuario` NULL, `usuario_ingresado`, `tipo_dispositivo`, índice por fecha; `usuarios.intentos_fallidos`, `bloqueado_hasta`; tablas `tokens_recuperacion` y `tokens_revocados`; `CAMBIOS.md`
- [X] T002 [P] Seed: permiso `accesos.ver`; `APP_URL` en `config/env.js` y `.env.example`
- [X] T003 `firmarToken` con `jti`; `autenticar` rechaza tokens revocados y expone `req.sesion`
- [X] T004 [P] `models/Acceso.js` (reemplaza el modelo heredado) y eliminar el stub `accesosService.js`

## Phase 2: HU-15 Iniciar sesión (P1) 🎯 MVP

- [X] T005 [US1] Pruebas HU-15: login por correo y por usuario con pantalla del rol; mensaje genérico; bloqueo tras 3 fallos y desbloqueo; reinicio del contador; cuenta inactiva; registro con dispositivo
- [X] T006 [US1] `AuthService.iniciarSesion` + `POST /auth/login`

## Phase 3: HU-16 / HU-17 Recuperar y restablecer (P1)

- [X] T007 [US2] Pruebas HU-16: enlace de 30 min con hash; formato inválido 422; cuenta inexistente con el mismo mensaje
- [X] T008 [US3] Pruebas HU-17: restablecer y notificar; enlace usado o vencido 409; política y confirmación 422
- [X] T009 `solicitarRecuperacion`, `restablecer` + rutas

## Phase 4: HU-18 Cerrar sesión (P1)

- [X] T010 [US4] Pruebas HU-18: token revocado → 401; otras sesiones siguen
- [X] T011 `cerrarSesion` + `POST /auth/logout`, `GET /auth/sesion`

## Phase 5: HU-19 Bitácora de accesos (P3)

- [X] T012 [US5] Pruebas HU-19: filtros por fecha, usuario y resultado; 403 sin permiso
- [X] T013 `listarAccesos` + `GET /auth/accesos`

## Phase 6: Polish

- [ ] T014 Pantallas del frontend, incluida la casilla «Recordar mi usuario» (FR-004) — diferido
