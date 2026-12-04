# Contrato REST — 022 Administración del bot de Telegram

Base `/api/v1`, token obligatorio, permiso `telegram.administrar` en todos.

| # | Método y ruta | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|
| 252 | `GET /telegram/bot` | — | 200 `{ bot: { id, usuario, esBot }, enlace, nombre, descripcion, descripcionCorta, comandos: [{ comando, descripcion }], polling: { activo, ultimaConsulta }, latenciaMs }` | 401, 403, 502, 503, 504 | HU-149 |
| 253 | `PUT /telegram/bot` | `{ nombre?, descripcion?, descripcionCorta? }` | 200 perfil actualizado | 400 cuerpo vacío, 422, 502–504 | HU-149 |
| 254 | `PUT /telegram/bot/comandos` | `{ comandos: [{ comando, descripcion }] }` | 200 perfil | 422 (`comandos[i].comando`, `comandos[i].descripcion`) | HU-150 |
| 255 | `PATCH /telegram/bot/polling` | `{ activo: boolean }` | 200 `{ activo, ultimaConsulta }` | 422, 503 | HU-152 |
| 256 | `POST /telegram/bot/mensajes` | `{ idVinculo, texto }` | 201 `{ envio, vinculo }` | 404, 409 (inactivo o bloqueado), 422, 502–504 | HU-153 |
| 257 | `GET /telegram/vinculos` | `?estado&tipoTitular&q&page&limit` | 200 listado `[{ id, titular: { tipo, id, nombre }, vinculado, usuarioTelegram, chat: "***1234", estado, motivo, vinculadoEn, desvinculadoEn }]` + `meta` | 422 | HU-151 |
| 258 | `PATCH /telegram/vinculos/:id/estado` | `{ estado: "inactivo", motivo? }` | 200 vínculo | 400 id, 404, 409 ya inactivo, 422 | HU-151 |
| 259 | `GET /telegram/envios` | `?canal=telegram\|correo&estado&tipo&desde&hasta&page&limit` | 200 listado de `Envio` + `meta` | 422 | HU-154 |
