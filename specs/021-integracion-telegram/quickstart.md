# Quickstart: Integración con la API externa de Telegram

1. En `BACKEND/.env`: `TELEGRAM_BOT_TOKEN=<token de @BotFather>` y `TELEGRAM_BOT_USERNAME=IbizaNightClubBot`. Opcionales: `TELEGRAM_TIMEOUT_MS` y `TELEGRAM_CACHE_SEGUNDOS`.
2. Estado en vivo:

```bash
curl "localhost:3000/api/v1/telegram/estado?fresco=true" -H "Authorization: Bearer $TOKEN_ADMIN"   # va a Telegram
curl  localhost:3000/api/v1/telegram/estado             -H "Authorization: Bearer $TOKEN_ADMIN"   # meta.cache.enCache = true
```

3. Prueba **en vivo** de punta a punta contra el bot real. Pide abrir un enlace en Telegram y pulsar dos botones:

```bash
npm run db:reset:test
npm run telegram:probar
```

4. Pruebas automáticas, sin red: `npx jest tests/telegramApi.test.js`. En Postman, la carpeta «021 Integracion API externa Telegram».
