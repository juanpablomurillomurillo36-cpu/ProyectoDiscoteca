---
description: "Tareas de implementación — 022 Administración del bot de Telegram"
---

# Tasks: Administración del bot de Telegram desde la aplicación

**Input**: Design documents from `specs/022-administracion-telegram/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/

## Phase 1: Setup

- [X] T001 `constants.js`: `PERMISOS.TELEGRAM_ADMINISTRAR`, `REGLAS_BOT_TELEGRAM` y acciones de bitácora (`configurar_bot`, `cambiar_polling`, `mensaje_prueba`)
- [X] T002 `mensajes.js`: grupo `BOT_TELEGRAM`
- [X] T003 Semilla: permiso `telegram.administrar` (el Administrador recibe todos los permisos activos); `database/CAMBIOS.md`

## Phase 2: Foundational

- [X] T004 `VinculoTelegram.aResumenAdmin()` con id, titular y chat enmascarado
- [X] T005 `VinculoTelegramService.obtener()` con el nombre del titular (usuario o cliente) y getters `pollingActivo` / `ultimoPolling`

## Phase 3: US1 — Perfil del bot (P1) · HU-149

- [X] T006 [US1] Pruebas HU-149 (en vivo, solo campos recibidos, 422, 403/401, 504)
- [X] T007 [US1] `BotTelegramService.perfil()` / `actualizarPerfil()` + `GET` y `PUT /telegram/bot`

## Phase 4: US2 — Comandos (P1) · HU-150

- [X] T008 [US2] Pruebas HU-150 (reemplazo, lista vacía, 422 por campo)
- [X] T009 [US2] `actualizarComandos()` + `PUT /telegram/bot/comandos`

## Phase 5: US3 — Vínculos (P1) · HU-151

- [X] T010 [US3] Pruebas HU-151 (lista con filtros, desactivar, 409, 422, 404)
- [X] T011 [US3] `VinculoTelegramService.listar()` / `cambiarEstado()` + `GET /telegram/vinculos` y `PATCH /telegram/vinculos/:id/estado`

## Phase 6: US4 — Long polling (P2) · HU-152

- [X] T012 [US4] Pruebas HU-152 y `PATCH /telegram/bot/polling`

## Phase 7: US5 — Mensaje de prueba (P2) · HU-153

- [X] T013 [US5] Pruebas HU-153 (entrega + envío `prueba`, bloqueo → 409 e inactivo, 404, 422)
- [X] T014 [US5] `enviarPrueba()` + `POST /telegram/bot/mensajes`

## Phase 8: US6 — Historial (P2) · HU-154

- [X] T015 [US6] `EnvioService.listar()` + `GET /telegram/envios` y sus pruebas

## Phase 9: Polish

- [X] T016 Carpeta Postman «022 Administracion del bot de Telegram» y `openapi.json` (`npm run docs:api`: 259 endpoints)
- [X] T017 README: endpoints 252–259
- [X] T018 Pantalla `FRONTEND/src/pages/telegram/administracion-bot.html` (ver `FRONTEND/specs/022-administracion-telegram`)
