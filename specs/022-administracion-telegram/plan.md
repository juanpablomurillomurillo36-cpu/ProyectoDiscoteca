# Implementation Plan: Administración del bot de Telegram desde la aplicación

**Branch**: `022-administracion-telegram` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

## Summary

Ocho endpoints bajo `/api/v1/telegram` para que el Administrador opere el bot sin @BotFather ni la base de datos: perfil y comandos en vivo (Bot API), long polling, vínculos de todos los titulares, mensaje de prueba e historial de envíos. Reutiliza el cliente `utils/telegram.js` de la 021 (timeout, 429, traducción a 502/503/504) y las tablas `vinculos_telegram` y `envios` de la 018.

## Technical Context

**Language/Version**: Node.js ≥ 20 (`fetch` nativo)
**Primary Dependencies**: Express 5. Sin dependencias nuevas
**Storage**: MySQL (`vinculos_telegram`, `envios`, `bitacora`); el perfil del bot vive en Telegram
**Testing**: Jest + Supertest con transporte simulado (`tests/botTelegram.test.js`); Newman (carpeta 022)
**Constraints**: el `chat_id` completo y el token nunca salen de la API (RNF-SEG-08)

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I SDD | Spec con `## Clarifications`, plan, tareas `[X]` y trazabilidad HU-149..HU-154 | ✅ |
| II Capas POO | `routes/botTelegram.routes` → `BotTelegramController` → `BotTelegramService`; vínculos en `VinculoTelegramService` (`listar`, `obtener`, `cambiarEstado`, `aResumenAdmin()` en el modelo); envíos en `EnvioService.listar` | ✅ |
| III Seguridad | Permiso nuevo `telegram.administrar` (solo Administrador); chat enmascarado | ✅ |
| IV Integridad | Desactivar vínculo en transacción con bitácora; sin tablas ni columnas nuevas | ✅ |
| VI Pruebas | 17 pruebas Jest; 16 casos Postman (éxito + error por endpoint) | ✅ |
| VII Simplicidad | Reutiliza el cliente de Telegram de la 021 y los modelos de la 018 | ✅ |

## Project Structure

```text
BACKEND/
├── src/routes/botTelegram.routes.js         /api/v1/telegram/bot (GET, PUT, PUT /comandos, PATCH /polling, POST /mensajes)
├── src/controllers/botTelegram.controller.js
├── src/services/botTelegram.service.js      perfil, comandos, polling, mensaje de prueba
├── src/routes/vinculoTelegram.routes.js     + GET /vinculos, PATCH /vinculos/:id/estado
├── src/routes/envio.routes.js               exporta { campanas, telegram }: + GET /telegram/envios
├── src/services/vinculoTelegram.service.js  + listar, obtener, cambiarEstado, pollingActivo
├── src/services/envio.service.js            + listar
├── src/models/VinculoTelegram.js            + aResumenAdmin(), nombreTitular
├── src/utils/constants.js                   + PERMISOS.TELEGRAM_ADMINISTRAR, REGLAS_BOT_TELEGRAM, acciones de bitácora
├── src/utils/mensajes.js                    + BOT_TELEGRAM
├── database/02_datos_prueba.sql             + permiso telegram.administrar
├── docs/api/casos.js                        + carpeta 022
└── tests/botTelegram.test.js
```

## Complexity Tracking

Sin violaciones.
