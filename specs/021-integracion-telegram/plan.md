# Implementation Plan: Integración con la API externa de Telegram

**Branch**: `021-integracion-telegram` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Formaliza el consumo de la Telegram Bot API (la API externa que agrega valor):

- Un endpoint en vivo, `GET /api/v1/telegram/estado`, con caché TTL.
- Fallas externas traducidas a 502, 503 y 504.
- *Timeout* configurable y reintento ante 429.
- El token solo en `.env`.
- Una prueba en vivo reproducible contra el bot real.

## Technical Context

**Language/Version**: Node.js ≥ 20 (`fetch` y `AbortSignal.timeout` nativos)
**Primary Dependencies**: Express 5. No hay dependencias nuevas para la integración
**Storage**: caché en memoria (`utils/CacheTTL`); MySQL para vínculos y envíos (018)
**Testing**: Jest + Supertest con un transporte simulado (`tests/telegramApi.test.js`); prueba en vivo con `npm run telegram:probar`; Newman (carpeta 021)
**Target Platform**: servidor Linux o Windows con salida HTTPS a `api.telegram.org`
**Performance Goals**: estado desde la caché en menos de 50 ms; ninguna llamada espera más de `TELEGRAM_TIMEOUT_MS`
**Constraints**: el token nunca sale de `.env`; sin URL pública (por eso *long polling*)
**Scale/Scope**: una instancia; límite de Telegram de unos 30 mensajes por segundo (se respeta `retry_after`)

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I SDD | Spec creada con `/speckit.specify`, aclarada (`## Clarifications`), con plan y tareas `[X]` | ✅ |
| II Capas POO | `ClienteTelegram` (utils) con `aError()`, `CacheTTL` (clase con campos privados), `telegramService.estado()`, `TelegramController.estado` | ✅ |
| III Seguridad | `GET /telegram/estado` exige `notificaciones.metricas` (Administrador); RNF-SEG-08 para el token | ✅ |
| IV Errores | 502, 503 y 504 en `HTTP` y `CODIGO_ERROR`, con fábricas en `AppError` y el sobre `{ ok:false, error }` | ✅ |
| VI Pruebas | 14 pruebas Jest, carpeta Postman 021 y prueba en vivo | ✅ |
| VII Simplicidad | `fetch` nativo y caché propia de 60 líneas, sin Redis ni SDK de Telegram | ✅ |

## Project Structure

```text
BACKEND/
├── .env / .env.example          TELEGRAM_BOT_TOKEN, _USERNAME, _POLLING_SEGUNDOS, _TIMEOUT_MS, _CACHE_SEGUNDOS
├── src/config/env.js            config.telegram.{token, usuarioBot, pausaPollingSegundos, timeoutMs, cacheSegundos}
├── src/utils/telegram.js        cliente Bot API: timeout, 429, ErrorTelegram, aError() -> 502/503/504
├── src/utils/CacheTTL.js        caché con TTL (getMe y chat por correo)
├── src/utils/notificador.js     caché de chats + invalidación
├── src/services/telegram.service.js   estado() en vivo
├── src/routes/notificacion.routes.js  GET /telegram/estado
├── scripts/probarTelegram.js    prueba EN VIVO (npm run telegram:probar)
└── tests/telegramApi.test.js
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Caché en memoria por proceso | Evita una llamada a Telegram por petición | Redis agrega infraestructura que una sola instancia no necesita |
