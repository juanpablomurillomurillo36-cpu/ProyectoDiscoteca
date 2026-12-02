# Contrato REST — 021 Integración con la API externa de Telegram

Base `/api/v1`, token obligatorio.

| # | Método y ruta | Permiso | Query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `GET /telegram/estado` | `notificaciones.metricas` | `fresco=true` (salta la caché) | 200 `{ ok, mensaje, datos: { bot: { id, usuario, nombre, esBot }, enlace, polling: { activo, ultimaConsulta }, latenciaMs }, meta: { cache: { enCache, edadSegundos, ttlSegundos, chats: { entradas, aciertos, fallos } } } }` | 401; 403; **502** `API_EXTERNA_ERROR`; **503** `API_EXTERNA_NO_DISPONIBLE`; **504** `API_EXTERNA_TIEMPO_AGOTADO` | HU-146, HU-147 |
| 2 | `POST /telegram/vinculos`, `POST /telegram/clientes/:id/vinculos` (018) | — | — | 201 | **503** si el bot no está configurado (antes 409) | HU-147 |

Ejemplo de error de la API externa:

```json
{
  "ok": false,
  "error": {
    "codigo": "API_EXTERNA_TIEMPO_AGOTADO",
    "mensaje": "La API de Telegram no respondio a tiempo",
    "detalles": [{ "campo": "telegram", "mensaje": "Telegram no respondio en 10000 ms" }]
  }
}
```

Variables de `.env`: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_POLLING_SEGUNDOS` (3), `TELEGRAM_TIMEOUT_MS` (10000) y `TELEGRAM_CACHE_SEGUNDOS` (60).
