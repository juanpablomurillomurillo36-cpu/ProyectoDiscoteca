# Quickstart: Notificaciones

1. Cree el bot con @BotFather y ponga `TELEGRAM_BOT_TOKEN` y `TELEGRAM_BOT_USERNAME` en `BACKEND/.env` (vea `.env.example`). Sin token, todo sale por correo.
2. `npm run dev`: el banner muestra `Telegram : @<bot> (long polling)` y el servidor empieza a recibir los mensajes del bot.

Datos semilla:
- 4 plantillas (una inactiva) y la configuración de cumpleaños con la plantilla 2 y el cupón `CUMPLE15`.
- Las listas «Frecuentes» (categoría 2 + Lucas como miembro manual) y «VIP».
- Una campaña semanal programada y otra ya enviada, con sus 4 envíos (Telegram, correo, fallido por bloqueo y omitido).
- Vínculos ficticios: Valentina (cliente), el Administrador y uno inactivo de Paola. Felipe está dado de baja de las promociones.

```bash
# Vincular mi Telegram: abra el enlace y pulse «Iniciar»
curl -X POST localhost:3000/api/v1/telegram/vinculos -H "Authorization: Bearer $TOKEN"
curl localhost:3000/api/v1/telegram/vinculos/me -H "Authorization: Bearer $TOKEN"

# Campaña semanal a una lista
curl -X POST localhost:3000/api/v1/campanas -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"tipo":"promocion","titulo":"{{nombre}}, viernes de cocteles","cuerpo":"2x1 de 9 a 11 p. m.","idLista":1,"programadaPara":"2026-12-04T16:00","recurrencia":"semanal"}'
curl -X POST localhost:3000/api/v1/campanas/3/envio -H "Authorization: Bearer $TOKEN"     # enviar ya
curl "localhost:3000/api/v1/campanas/metricas?tipo=promocion" -H "Authorization: Bearer $TOKEN"

# Plantilla de prueba a mi Telegram
curl -X POST localhost:3000/api/v1/plantillas/1/prueba -H "Authorization: Bearer $TOKEN"
```

Pruebas: `tests/notificaciones.test.js`. Usan `telegram.usarTransporte(fn)` para simular la Bot API y nunca llaman a Telegram.
