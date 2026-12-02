---
description: "Tareas de implementación — 021 Integración con la API externa de Telegram"
---

# Tasks: Integración con la API externa de Telegram

**Input**: Design documents from `specs/021-integracion-telegram/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Phase 1: Setup

- [X] T001 `.env.example`: `TELEGRAM_TIMEOUT_MS` y `TELEGRAM_CACHE_SEGUNDOS` (además del token y el usuario de la 018)
- [X] T002 `src/config/env.js`: `config.telegram.timeoutMs` y `config.telegram.cacheSegundos`

## Phase 2: Foundational

- [X] T003 [P] `HTTP` 502, 503 y 504, `CODIGO_ERROR` `API_EXTERNA_*` y fábricas en `AppError` (`apiExternaError`, `apiExternaNoDisponible`, `apiExternaTiempoAgotado`)
- [X] T004 [P] `src/utils/CacheTTL.js` (TTL, solo éxitos, estadísticas)
- [X] T005 `src/utils/telegram.js`: *timeout* con `AbortSignal.timeout`, errores de red, de *timeout* y de respuesta inválida, y `ClienteTelegram.aError()`

## Phase 3: User Story 1 — Estado en vivo con caché (P1) · HU-146

- [X] T006 [US1] Pruebas HU-146 en `tests/telegramApi.test.js` (en vivo, caché, `?fresco`, permisos, TTL)
- [X] T007 [US1] `telegramService.estado()` + `TelegramController.estado` + `GET /telegram/estado`
- [X] T008 [US1] Caché del chat por correo en `notificador` con invalidación al vincular, desvincular o bloquear

## Phase 4: User Story 2 — 502 / 503 / 504 (P1) · HU-147

- [X] T009 [US2] Pruebas HU-147 (5xx → 502, respuesta inválida → 502, red o 401 → 503, sin configurar → 503, *timeout* → 504, la caché sobrevive a una falla)
- [X] T010 [US2] El enlace de vinculación sin bot configurado pasa de 409 a 503; se ajusta `tests/notificaciones.test.js`

## Phase 5: User Story 3 — Timeout y 429 (P2) · HU-148

- [X] T011 [US3] Pruebas HU-148 (429 con `retry_after` y reintento, 429 persistente → 502, *timeout*, red y JSON inválido con `fetch` simulado)

## Phase 6: Polish

- [X] T012 `scripts/probarTelegram.js` + `npm run telegram:probar` (prueba en vivo); resultado en `research.md` R6
- [X] T013 Carpeta Postman «021 Integracion API externa Telegram» y operación en `openapi.json`
- [X] T014 Constitución: variables de entorno y códigos 502/503/504
