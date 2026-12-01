# Feature Specification: Notificaciones

**Feature Branch**: `018-notificaciones`  
**Created**: 2026-11-21 · **Revisada**: 2026-11-28 (canal Telegram)  
**Status**: Draft  
**Proyecto**: Sistema de Gestión Integral para Discoteca (Discoteca (Envigado)) · **SRS**: `SRS-Discoteca-v2.0.md` §4.18 · **Historias**: HU-126 – HU-132, HU-132b  
**Input**: "Envía notificaciones a los clientes sobre promociones, eventos especiales y cumpleaños por **Telegram** (Telegram Bot API), con plantillas reutilizables, listas segmentadas, envíos programados y recurrentes, monitoreo y baja de suscripción. El mismo canal se usa para todas las notificaciones del sistema, con respaldo por correo. Actores: Administrador, Empleado, Cliente."

> Spec generada a partir del SRS v2.0 y de las historias de usuario del proyecto. Respeta la estructura de `spec-template.md` de spec-kit; los encabezados van en español con su equivalente en inglés.
>
> **Cambio 2026-11-28 (solicitado por el equipo):** el canal principal pasa de correo electrónico a **Telegram Bot API**. Un bot de Telegram solo puede escribir a personas que iniciaron una conversación con él, por eso se agrega la historia HU-132b (vincular Telegram). Cuando la persona no tiene Telegram vinculado, la notificación se envía por correo (respaldo); si tampoco tiene correo, se omite y queda registrada. Este cambio debe reflejarse en el SRS §4.18 (RF-NOT-*) y en §3.3 (interfaces con servicios externos).

## Clarifications (Aclaraciones)

### Session 2026-11-27

- Q: ¿Las exportaciones a PDF, CSV o Excel las genera el backend? → A: No: la API entrega los listados y reportes en JSON (`?formato=json`; otro formato → 422) y el frontend genera los archivos. Decisión del equipo.
- Q: ¿Esta entrega incluye las pantallas (frontend)? → A: No: solo el backend (API REST con Node.js y Express); las pantallas quedan diferidas y marcadas como tarea pendiente.

### Session 2026-11-28

- Q: ¿Por qué canal se envían las notificaciones? → A: Por la Telegram Bot API como canal principal, con el correo como respaldo (cambio pedido por el equipo; ver la spec 021). → FR-000, FR-013
- Q: ¿Quién crea el bot y dónde se guarda el token? → A: El equipo lo crea con @BotFather y guarda `TELEGRAM_BOT_TOKEN` y `TELEGRAM_BOT_USERNAME` en `BACKEND/.env`. → RNF-SEG-08
- Q: ¿Qué notificaciones y a quiénes? → A: Absolutamente todas, para clientes, empleados y administradores. → FR-013
- Q: ¿Cómo recibe el sistema los mensajes del bot? → A: Por *long polling* (`getUpdates`), porque no hay URL pública. → FR-014
- Q: ¿Qué pasa si la persona no vinculó Telegram? → A: Recibe el aviso por correo; sin correo, el envío se omite y queda registrado. → RN-38b

## Escenarios de usuario y pruebas (User Scenarios & Testing) *(obligatorio)*

### Historia 0 — Vincular mi Telegram (Prioridad: P1) · HU-132b

**Como** Cliente, Empleado o Administrador, **quiero** vincular mi cuenta de Telegram con el bot de la discoteca, **para** recibir mis notificaciones por Telegram.

**Por qué esta prioridad (Why this priority)**: Sin vínculo el bot no puede escribirle a nadie (restricción de la Telegram Bot API); todas las demás historias dependen de esta.

**Prueba independiente (Independent Test)**: `POST /api/v1/telegram/vinculos` (genera el enlace), simulación de la actualización `/start <código>` que recibe el bot, `GET /api/v1/telegram/vinculos/me` y `DELETE /api/v1/telegram/vinculos/me`; pantalla «Mi perfil › Telegram».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** que inicié sesión, **cuando** pulso «Vincular Telegram», **entonces** recibo un enlace `https://t.me/<bot>?start=<código>` de un solo uso que vence en 30 minutos.
2. **Dado** el enlace, **cuando** lo abro en Telegram y pulso «Iniciar», **entonces** el bot me responde «Tu cuenta quedó vinculada» y mi perfil muestra Telegram vinculado.
3. **Dado** un código vencido, usado o inexistente, **cuando** el bot lo recibe, **entonces** responde que el enlace no es válido y no vincula nada.
4. **Dado** mi Telegram vinculado, **cuando** pulso «Desvincular» o bloqueo el bot, **entonces** dejo de recibir mensajes por Telegram y vuelvo a recibirlos por correo.

### Historia 1 — Programar una campaña de promociones (Prioridad: P2) · HU-126

**Como** Administrador o Empleado, **quiero** programar el envío de promociones por Telegram a un grupo de clientes, único o recurrente, **para** aumentar las ventas.

**Por qué esta prioridad (Why this priority)**: Prioridad Media en el backlog del proyecto. Aporta valor porque permite aumentar las ventas.

**Prueba independiente (Independent Test)**: `POST /api/v1/campanas`, `PUT /api/v1/campanas/:id`, `PATCH /api/v1/campanas/:id/estado`; pantalla «Notificaciones › Nueva campaña».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** título, mensaje, una imagen, la lista «Frecuentes» y el envío el viernes a las 4:00 p. m. con recurrencia semanal, **cuando** programo la campaña, **entonces** queda programada y se envía cada viernes a la hora definida.
2. **Dado** el envío, **cuando** termina, **entonces** cada mensaje queda registrado con fecha, hora, destinatario, canal (telegram o correo) y estado (enviado, fallido u omitido con la razón).
3. **Dado** un cliente que se dio de baja, **cuando** se envía la campaña, **entonces** no lo recibe.
4. **Dado** un cliente suscrito sin Telegram vinculado y con correo, **cuando** se envía la campaña, **entonces** la recibe por correo (respaldo) y el envío queda con canal correo.

### Historia 2 — Notificar eventos especiales (Prioridad: P2) · HU-127

**Como** Administrador, **quiero** enviar una notificación de un evento especial con imagen o video a los clientes objetivo, **para** informarles las novedades.

**Prueba independiente (Independent Test)**: `POST /api/v1/campanas` con tipo evento; pantalla «Notificaciones › Evento especial».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** el evento «Noche de los 80», **cuando** creo la notificación con su imagen y la lista «VIP», **entonces** el mensaje de Telegram (foto con descripción) incluye nombre, fecha, hora e imagen del evento y cada envío queda registrado con su estado.

### Historia 3 — Felicitar a los clientes en su cumpleaños (Prioridad: P2) · HU-128

**Como** Administrador o Empleado, **quiero** que cada cliente reciba un mensaje personalizado con un cupón el día de su cumpleaños, **para** fortalecer la relación con el cliente.

**Prueba independiente (Independent Test)**: `GET /api/v1/configuracion/cumpleanos`, `PUT /api/v1/configuracion/cumpleanos`, tarea programada diaria; pantalla «Configuración › Cumpleaños».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un cliente con fecha de nacimiento hoy y Telegram vinculado (o correo), **cuando** corre el proceso diario de las 10:00 a. m., **entonces** recibe el mensaje con su nombre y un cupón de descuento y el envío queda registrado.
2. **Dado** un cliente sin fecha de nacimiento o sin Telegram ni correo, **cuando** corre el proceso, **entonces** se omite y queda en el registro como omitido.

### Historia 4 — Gestionar plantillas de mensaje (Prioridad: P2) · HU-129

**Como** Administrador, **quiero** crear, editar, duplicar y eliminar plantillas de mensaje con variables, **para** agilizar los envíos.

**Prueba independiente (Independent Test)**: `GET/POST /api/v1/plantillas`, `PUT /api/v1/plantillas/:id`, `POST /api/v1/plantillas/:id/prueba`; pantalla «Notificaciones › Plantillas».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** una plantilla de promoción con {{nombre}} en el título, **cuando** la guardo y envío una prueba a mi Telegram, **entonces** el mensaje de prueba llega con el nombre reemplazado.
2. **Dado** una plantilla usada en campañas programadas, **cuando** intento eliminarla, **entonces** el sistema lo impide y sugiere inactivarla.

### Historia 5 — Monitorear los envíos (Prioridad: P3) · HU-130

**Como** Administrador, **quiero** ver cuántos mensajes se enviaron, fallaron y se omitieron, por canal, **para** asegurar la entrega de las notificaciones.

**Prueba independiente (Independent Test)**: `GET /api/v1/campanas/metricas?tipo&desde&hasta&formato`; pantalla «Notificaciones › Monitor de envíos».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un rango de fechas y el tipo promoción, **cuando** abro el monitor, **entonces** veo por campaña los enviados por Telegram, los enviados por correo, los fallidos (con el motivo, p. ej. «el usuario bloqueó el bot») y los omitidos.

### Historia 6 — Gestionar listas de destinatarios (Prioridad: P2) · HU-131

**Como** Empleado o Administrador, **quiero** crear listas de clientes por tipo de notificación y segmentarlas, **para** enviar cada notificación a quien corresponde.

**Prueba independiente (Independent Test)**: `GET/POST /api/v1/listas`, `PUT /api/v1/listas/:id`; pantalla «Notificaciones › Listas».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** los criterios categoría Frecuente y ciudad Envigado, **cuando** creo la lista «Frecuentes Envigado», **entonces** incluye a los clientes que cumplen los criterios y tienen autorización, indicando cuántos tienen Telegram vinculado.
2. **Dado** una lista, **cuando** agrego o quito clientes manualmente, o la importo o exporto, **entonces** se actualiza.

### Historia 7 — Darme de baja de las notificaciones (Prioridad: P2) · HU-132

**Como** Cliente, **quiero** dejar de recibir promociones desde Telegram, el correo o mi perfil, **para** controlar lo que recibo.

**Prueba independiente (Independent Test)**: botón «Darme de baja» del mensaje de Telegram y comando `/baja`, `POST /api/v1/suscripciones/baja?token` (enlace del correo de respaldo), `GET/PUT /api/v1/clientes/me/suscripciones`; pantallas «Baja de suscripción (pública)» y «Portal del cliente › Mis suscripciones».

**Escenarios de aceptación (Acceptance Scenarios)**:

1. **Dado** un mensaje promocional en Telegram, **cuando** pulso el botón «Darme de baja» o escribo `/baja`, **entonces** el bot confirma y no recibo más promociones.
2. **Dado** un correo promocional de respaldo, **cuando** pulso «Darme de baja», **entonces** sin iniciar sesión veo la confirmación y no recibo más promociones.
3. **Dado** Mi perfil › Suscripciones, **cuando** desmarco promociones o eventos, **entonces** se guarda mi preferencia; los cumpleaños se controlan aparte.

### Casos límite (Edge Cases)

- Campaña programada cuya lista quedó vacía por bajas: se marca enviada con 0 destinatarios y se informa.
- Cliente nacido el 29 de febrero: en años no bisiestos se felicita el 28 de febrero.
- El usuario bloqueó el bot (Telegram responde 403): el envío queda fallido con ese motivo, el vínculo se marca inactivo y los siguientes mensajes se envían por correo.
- Límite de la Telegram Bot API (error 429 con `retry_after`): el envío espera el tiempo indicado y reintenta, sin detener los demás.
- Bot sin configurar (`TELEGRAM_BOT_TOKEN` vacío): todo se envía por correo y el monitor lo indica.

## Requerimientos (Requirements) *(obligatorio)*

### Requerimientos funcionales (Functional Requirements)

- **FR-000**: El sistema DEBE permitir a clientes, empleados y administradores vincular y desvincular su Telegram con el bot mediante un enlace `t.me/<bot>?start=<código>` de un solo uso (30 minutos), guardando el `chat_id`. *(RF-NOT-00 · HU-132b)*
- **FR-001**: El sistema DEBE programar campañas de promociones con título, mensaje o plantilla, imagen o archivo, lista de destinatarios o todos los suscritos, fecha y hora de envío y recurrencia (ninguna, diaria, semanal, mensual). *(RF-NOT-01 · HU-126)*
- **FR-002**: El sistema DEBE registrar cada envío con fecha, hora, destinatario, canal, estado e identificador del mensaje de Telegram o razón de falla, y desactivar el vínculo cuando el usuario bloquea el bot. *(RF-NOT-02 · HU-126)*
- **FR-003**: El sistema DEBE incluir en cada mensaje promocional un botón «Darme de baja» (Telegram) o un enlace de baja (correo de respaldo) y excluir a los clientes sin autorización o dados de baja. *(RF-NOT-03 · HU-126)*
- **FR-004**: El sistema DEBE enviar notificaciones de eventos especiales vinculadas a un evento, con imagen (foto de Telegram) y enlaces a video, a los grupos de clientes elegidos, registrando cada envío y respetando las bajas. *(RF-NOT-04 · HU-127)*
- **FR-005**: El sistema DEBE enviar diariamente un mensaje de cumpleaños personalizado con el nombre del cliente y un cupón o beneficio configurable, usando la plantilla de cumpleaños. *(RF-NOT-05 · HU-128)*
- **FR-006**: El sistema DEBE omitir y registrar a los clientes sin fecha de nacimiento o sin Telegram ni correo y registrar el estado de cada envío. *(RF-NOT-06 · HU-128)*
- **FR-007**: El sistema DEBE gestionar plantillas de mensaje (crear, editar, duplicar, eliminar o inactivar) con variables de personalización y tipo de notificación asociado. *(RF-NOT-07 · HU-129)*
- **FR-008**: El sistema DEBE permitir enviar un mensaje de prueba de una plantilla al Telegram (o correo) del usuario que la edita. *(RF-NOT-08 · HU-129)*
- **FR-009**: El sistema DEBE mostrar el número de mensajes enviados por canal, fallidos y omitidos por campaña, filtrable por tipo y fecha. *(RF-NOT-09 · HU-130)*
- **FR-010**: El sistema DEBE crear, editar y eliminar listas de destinatarios por tipo de notificación, segmentadas por categoría, nivel VIP, ciudad, género y preferencias, con miembros manuales. *(RF-NOT-10 · HU-131)*
- **FR-011**: El sistema DEBE importar y exportar listas, validando que los importados sean clientes registrados. *(RF-NOT-11 · HU-131)*
- **FR-012**: El sistema DEBE procesar la baja de suscripción desde Telegram (botón y comando `/baja`), desde el enlace del correo sin iniciar sesión y desde el perfil del cliente, por tipo de notificación. *(RF-NOT-12 · HU-132)*
- **FR-013**: El sistema DEBE usar el mismo servicio de notificación para todos los avisos del sistema (recuperación y cambio de contraseña, alertas de stock, reservas, eventos y fiestas privadas, recordatorios de agenda, comprobantes y puntos): Telegram si el destinatario lo vinculó, correo como respaldo, y registro si no hay canal. *(RF-NOT-13 · transversal)*
- **FR-014**: El sistema DEBE recibir las actualizaciones del bot por *long polling* (`getUpdates`) para procesar `/start <código>`, `/baja` y el botón de baja, sin requerir una URL pública. *(RF-NOT-14 · HU-132b)*

### Requerimientos no funcionales aplicables

Aplican todos los principios de `constitution.md` y los RNF transversales del SRS §5. En particular:

- **RNF-PRI-01**: Los formularios de registro de clientes y empleados deben mostrar el aviso de privacidad y exigir la autorización de tratamiento de datos (Ley 1581 de 2012); la autorización para recibir promociones debe ser una casilla aparte, desmarcada por defecto.
- **RNF-PRI-04**: Cada mensaje promocional debe permitir darse de baja sin iniciar sesión (botón en Telegram o enlace en el correo); la baja se aplica a los envíos programados desde ese momento.
- **RNF-SEG-08** *(nuevo)*: El token del bot se guarda solo en variables de entorno (`TELEGRAM_BOT_TOKEN`), nunca en el repositorio, en respuestas de la API ni en la bitácora; el `chat_id` es un dato personal y solo lo ven el titular y los roles con permiso.

### Entidades clave (Key Entities)

- **VinculoTelegram**: Chat vinculado. Atributos: id_vinculo, tipo_titular (usuario, cliente, empleado), id_titular, chat_id, usuario_telegram, estado, vinculado_en, desvinculado_en.
- **CodigoVinculacion**: Enlace de un solo uso. Atributos: id_codigo, tipo_titular, id_titular, codigo_hash, expira_en, usado.
- **Plantilla**: Plantilla de mensaje. Atributos: id_plantilla, nombre, tipo, titulo, cuerpo, estado.
- **ListaDestinatarios**: Segmento. Atributos: id_lista, nombre, criterios_json, tipo_notificacion, created_at.
- **ListaCliente**: Miembros manuales. Atributos: id_lista, id_cliente, PK compuesta.
- **Campana**: Envío programado. Atributos: id_campana, tipo, id_plantilla, titulo, cuerpo, id_lista, id_evento, programada_para, recurrencia, estado, id_usuario.
- **Envio**: Mensaje individual. Atributos: id_envio, id_campana, id_cliente, canal, destino, id_mensaje_telegram, estado, motivo, fecha.
- **AdjuntoCampana**: Multimedia. Atributos: id_adjunto, id_campana, url, tipo.

## Criterios de éxito (Success Criteria) *(obligatorio)*

### Resultados medibles (Measurable Outcomes)

- **SC-001**: El 100 % de los mensajes promocionales tiene una forma de baja funcional (botón en Telegram o enlace en el correo).
- **SC-002**: El 0 % de las campañas llega a clientes dados de baja.
- **SC-003**: El 100 % de los envíos fallidos por bloqueo del bot desactiva el vínculo y el siguiente aviso usa el correo.

## Supuestos (Assumptions)

- Se implementa después de (o junto con) las specs: 007-clientes, 014-eventos.
- El equipo crea el bot con @BotFather y configura `TELEGRAM_BOT_TOKEN` y `TELEGRAM_BOT_USERNAME` en `BACKEND/.env`; sin token, el sistema usa solo el correo.
- Las pruebas automatizadas no llaman a Telegram: usan un cliente simulado de la Bot API.
- La Bot API se usa con `fetch` nativo de Node.js (sin dependencias nuevas): `sendMessage`, `sendPhoto`, `getUpdates`, `answerCallbackQuery`.

## Insumos para `/speckit.plan` (no normativo)

**API REST sugerida** (base `/api/v1`):

| Método | Ruta | Propósito | HU |
|---|---|---|---|
| POST | `/api/v1/telegram/vinculos` | Generar el enlace de vinculación del usuario autenticado | HU-132b |
| GET | `/api/v1/telegram/vinculos/me` | Estado de mi vínculo | HU-132b |
| DELETE | `/api/v1/telegram/vinculos/me` | Desvincular | HU-132b |
| (tarea | `long polling` | continuo) | `/start`, `/baja`, botón de baja | HU-132b, HU-132 |
| POST | `/api/v1/campanas` | Programar una campaña | HU-126, HU-127 |
| PUT | `/api/v1/campanas/:id` | Actualizar | HU-126 |
| PATCH | `/api/v1/campanas/:id/estado` | Cambiar estado | HU-126 |
| (tarea | `programada` | cada minuto) | HU-126, HU-128 |
| GET / PUT | `/api/v1/configuracion/cumpleanos` | Configuración de cumpleaños | HU-128 |
| GET / POST | `/api/v1/plantillas` | Plantillas | HU-129 |
| PUT / DELETE | `/api/v1/plantillas/:id` | Actualizar / inactivar | HU-129 |
| POST | `/api/v1/plantillas/:id/duplicado` · `/prueba` | Duplicar / probar | HU-129 |
| GET | `/api/v1/campanas/metricas?tipo&desde&hasta` | Monitor de envíos | HU-130 |
| GET / POST | `/api/v1/listas` · PUT / DELETE `/api/v1/listas/:id` | Listas | HU-131 |
| POST | `/api/v1/listas/:id/importacion` · GET `/exportacion` | Importar / exportar | HU-131 |
| POST | `/api/v1/suscripciones/baja?token` | Baja desde el correo de respaldo | HU-132 |
| GET / PUT | `/api/v1/clientes/me/suscripciones` | Mis suscripciones | HU-132 |

**Modelo de datos (lógico):** las entidades de la sección anterior; `Envio.canal` ENUM('telegram','correo'), `Envio.estado` ENUM('pendiente','enviado','fallido','omitido'), `Plantilla.cuerpo` con variables {{nombre}}, {{fecha}}, {{cupon}} y formato HTML de Telegram (`parse_mode=HTML`).

**Reglas de negocio:**

- **RN-36**: Las campañas de promociones y eventos solo se envían a clientes activos con autorización de promociones vigente y sin baja; la felicitación de cumpleaños solo a clientes con fecha de nacimiento y algún canal (Telegram o correo).
- **RN-37**: Todo mensaje promocional incluye la opción de baja; el bloqueo del bot desactiva el vínculo de Telegram y un rebote permanente de correo marca el correo como inválido para envíos futuros.
- **RN-38b** *(nuevo)*: Una notificación se entrega por Telegram si el destinatario tiene un vínculo activo; si no, por correo; si no tiene ninguno, se omite y se registra el motivo.

## Trazabilidad

| Historia spec | HU | RF | Excel |
|---|---|---|---|
| 0 | HU-132b | RF-NOT-00, RF-NOT-14 | Nueva (cambio a Telegram) |
| 1 | HU-126 | RF-NOT-01, RF-NOT-02, RF-NOT-03 | HU_198, HU_203 |
| 2 | HU-127 | RF-NOT-04 | HU_199 |
| 3 | HU-128 | RF-NOT-05, RF-NOT-06 | HU_200, HU_204 |
| 4 | HU-129 | RF-NOT-07, RF-NOT-08 | HU_201 |
| 5 | HU-130 | RF-NOT-09 | HU_202 |
| 6 | HU-131 | RF-NOT-10, RF-NOT-11 | HU_205 |
| 7 | HU-132 | RF-NOT-12 | Inferida (ficha) |
| — | transversal | RF-NOT-13 | Nueva (cambio a Telegram) |
