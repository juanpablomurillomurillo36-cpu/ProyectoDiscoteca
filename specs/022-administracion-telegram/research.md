# Research — 022 Administración del bot de Telegram

## R1. Métodos de la Bot API para el perfil

**Decisión**: `getMyName/setMyName`, `getMyDescription/setMyDescription`, `getMyShortDescription/setMyShortDescription`, `getMyCommands/setMyCommands/deleteMyCommands`.
**Razón**: son los mismos que usa @BotFather, se llaman con el token del bot y no requieren webhook. Límites oficiales: nombre 0–64, descripción 0–512, descripción corta 0–120, comando 1–32 `[a-z0-9_]`, descripción de comando 1–256, máximo 100 comandos.
**Alternativas**: guardar el perfil en la BD y sincronizar (rechazada: dos fuentes de verdad).

## R2. Reactivar vínculos

**Decisión**: el Administrador solo desactiva.
**Razón**: Telegram solo permite escribir a quien inició el bot; reactivar sin un `/start` nuevo enviaría mensajes a un chat que pudo cambiar de dueño.

## R3. Detener el polling

**Decisión**: bandera en memoria (`detenerPolling()` de la 018) y arranque en segundo plano (`iniciarPolling()` sin `await`).
**Razón**: no hay webhook ni URL pública (Clarifications de la 021). La espera de `getUpdates` en curso (≤ 25 s) termina sola.

## R4. Mensaje de prueba a un chat real

La semilla usa chats ficticios (`100000001`…): contra el bot real, el caso de éxito de la colección Postman responde 502 (`chat not found`) salvo que se use un vínculo creado con `POST /telegram/vinculos` y abierto en Telegram. Las pruebas Jest usan el transporte simulado.
