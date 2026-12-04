# Quickstart — 022 Administración del bot de Telegram

1. Configure `TELEGRAM_BOT_TOKEN` y `TELEGRAM_BOT_USERNAME` en `BACKEND/.env` y ejecute `npm run db:reset` (crea el permiso `telegram.administrar`).
2. `npm run dev` e inicie sesión como `admin` (`Discoteca2026*`).
3. `GET /api/v1/telegram/bot` → perfil en vivo.
4. `PUT /api/v1/telegram/bot/comandos` con `{"comandos":[{"comando":"ayuda","descripcion":"Ver los comandos"}]}` y abra el bot en Telegram: el menú muestra el comando.
5. Vincule su cuenta: `POST /api/v1/telegram/vinculos`, abra el enlace y pulse «Iniciar». Busque su vínculo en `GET /api/v1/telegram/vinculos?q=<su nombre>` y envíe `POST /api/v1/telegram/bot/mensajes` con `{"idVinculo":<id>,"texto":"Hola"}`.
6. Pruebas: `npx jest tests/botTelegram.test.js`.
7. En el frontend: menú **Telegram › Administración del bot**.
