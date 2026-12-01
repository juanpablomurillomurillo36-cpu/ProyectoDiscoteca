# Data Model: Integración con la API externa de Telegram

Sin tablas nuevas. Se reutilizan `vinculos_telegram`, `codigos_vinculacion` y `envios` (018).

## EstadoBot (en caché, no persistido)

`{ bot: { id, usuario, nombre, esBot }, enlace, polling: { activo, ultimaConsulta }, latenciaMs }`, armado a partir de `getMe`.

## CacheTTL (en memoria)

| Instancia | Clave | Valor | Tiempo de vida | Se invalida |
|---|---|---|---|---|
| `telegramService#cacheBot` | `getMe` | respuesta de `getMe` | `TELEGRAM_CACHE_SEGUNDOS` | con `?fresco=true` |
| `notificador#chats` | correo (en minúsculas) | `chat_id` o `null` | `TELEGRAM_CACHE_SEGUNDOS` | al vincular, desvincular o bloquear el bot |

Estadísticas: `{ entradas, aciertos, fallos, ttlSegundos }`, expuestas en `meta.cache`.

## Errores de la API externa

| `ErrorTelegram.codigo` | Origen | HTTP | `error.codigo` |
|---|---|---|---|
| 0 | sin `TELEGRAM_BOT_TOKEN` | 503 | `API_EXTERNA_NO_DISPONIBLE` |
| −1 | red (DNS, conexión rechazada) | 503 | `API_EXTERNA_NO_DISPONIBLE` |
| 401 / 404 | token rechazado o bot inexistente | 503 | `API_EXTERNA_NO_DISPONIBLE` |
| −2 | `AbortSignal.timeout` | 504 | `API_EXTERNA_TIEMPO_AGOTADO` |
| −3 | respuesta que no es JSON | 502 | `API_EXTERNA_ERROR` |
| 5xx, 400, 429 agotado | respuesta de error de Telegram | 502 | `API_EXTERNA_ERROR` |
| 403 al enviar | el usuario bloqueó el bot | (no llega a quien llama) | el envío queda fallido y el vínculo inactivo (018) |
