# Contrato REST — 018 Notificaciones

Base `/api/v1`. Todas las rutas exigen token, salvo `POST /suscripciones/baja`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /telegram/vinculos` | autenticado | — | 201 `{ enlace, bot, expiraEn, minutosVigencia }` | 409 bot sin configurar | HU-132b |
| 2 | `GET /telegram/vinculos/me` | autenticado | — | 200 `{ vinculado, usuarioTelegram, chat (enmascarado), estado, motivo, vinculadoEn, bot, botConfigurado }` | — | HU-132b |
| 3 | `DELETE /telegram/vinculos/me` | autenticado | — | 200 | 404 sin vínculo | HU-132b |
| 4 | `POST /telegram/clientes/:id/vinculos` | `telegram.vincular_clientes` | — | 201 enlace (del usuario del cliente o del cliente sin cuenta) | 404; 409 inactivo | HU-132b |
| 5 | (bot) `getUpdates` | — | `/start <código>`, `/start`, `/baja`, `/ayuda`, botón `baja:<tipo>`, bloqueo | respuesta del bot | código inválido o vencido | HU-132b, HU-132 |
| 6 | `GET /campanas` · `/:id` | `notificaciones.campanas` o `.eventos` | `?q&tipo&estado&desde&hasta&page&limit` | 200; el detalle trae `resumenEnvios` y los últimos 50 `envios` | 404 | HU-126 |
| 7 | `POST /campanas` | ídem (tipo `evento`: `notificaciones.eventos`) | `{ tipo, titulo?, cuerpo?, idPlantilla?, idLista?, idEvento?, imagenUrl?, videoUrl?, programadaPara: 'AAAA-MM-DDTHH:mm', recurrencia? }` | 201 programada | 422 (contenido, fecha pasada, variables, URL, evento requerido); 403 evento sin permiso; 409 plantilla inactiva o de otro tipo, evento no vigente | HU-126, HU-127 |
| 8 | `PUT /campanas/:id` | ídem | campos editables | 200 | 409 no editable | HU-126 |
| 9 | `PATCH /campanas/:id/estado` | ídem | `{ estado }` (programada, pausada, cancelada) | 200 | 409 transición | HU-126 |
| 10 | `POST /campanas/:id/envio` | ídem | — | 200 `{ destinatarios, enviadosTelegram, enviadosCorreo, fallidos, omitidos, aviso }` | 409 no programada | HU-126 |
| 11 | `GET /campanas/metricas` | `notificaciones.metricas` | `?tipo&desde&hasta&formato=json` | 200 `{ telegramConfigurado, aviso, totales, porCampana: [{ idCampana, titulo, tipo, enviadosTelegram, enviadosCorreo, fallidos, omitidos, motivosFallo[] }] }` | 422 | HU-130 |
| 12 | `GET/PUT /configuracion/cumpleanos` · `POST /configuracion/cumpleanos/ejecucion` | `notificaciones.cumpleanos` | `{ activo?, hora?, idPlantilla?, cupon?, beneficio? }` | 200; la ejecución devuelve el resumen | 422; 409 plantilla no de cumpleaños | HU-128 |
| 13 | `GET /plantillas` · `/:id` | `.plantillas`, `.campanas` o `.cumpleanos` | `?q&tipo&estado` | 200 con `variables` | 404 | HU-129 |
| 14 | `POST /plantillas` · `PUT /:id` · `DELETE /:id` | `notificaciones.plantillas` | `{ nombre, tipo, titulo, cuerpo, estado? }` | 201 / 200 | 422 variables; 409 nombre duplicado o en uso | HU-129 |
| 15 | `POST /plantillas/:id/duplicado` · `/:id/prueba` | `notificaciones.plantillas` | — | 201 «(copia)» / 200 `{ canal, titulo, cuerpo }` | 409 prueba fallida | HU-129 |
| 16 | `GET /listas` | `.listas`, `.campanas` o `.eventos` | `?q&tipo` | 200 con `conteo { miembros, elegibles, conTelegram }` | — | HU-131 |
| 17 | `POST /listas` · `GET/PUT/DELETE /listas/:id` | `notificaciones.listas` | `{ nombre, tipoNotificacion, criterios?, miembros? }` | 201 / 200; el detalle trae `miembros[{ id, nombreCompleto, manual, telegram, correo, elegible, motivo }]` | 422; 409 duplicada o en uso | HU-131 |
| 18 | `POST /listas/:id/miembros` | `notificaciones.listas` | `{ agregar?: [], quitar?: [] }` | 200 | 422 clientes inexistentes | HU-131 |
| 19 | `POST /listas/:id/importacion` · `GET /:id/exportacion` | `notificaciones.listas` | `{ documentos?: [], ids?: [] }` | 200 `{ agregados, yaEstaban, noEncontrados[] }` / `{ lista, total, miembros[] }` | 422 | HU-131 |
| 20 | `POST /suscripciones/baja?token` | **pública** | — | 200 `{ tipo, suscrito: false }` | 422 token inválido | HU-132 |
| 21 | `GET/PUT /clientes/me/suscripciones` | `clientes.perfil` | `{ promocion?, evento?, cumpleanos? }` booleanos | 200 `{ promocion, evento, cumpleanos, aceptaPromociones }` | 422 | HU-132 |
