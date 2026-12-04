# Feature Specification: Administración del bot de Telegram desde la aplicación

**Feature Branch**: `022-administracion-telegram`

**Created**: 2026-12-04

**Status**: Implementada

**Input**: User description: "Pantalla adicional de la API externa: estado y vinculación de notificaciones por Telegram. Se debe poder administrar el bot desde la aplicación."

> Amplía la 021 (consumo de la API externa) y la 018 (canal de notificaciones). La 021 solo expone el estado en vivo (`GET /telegram/estado`) y cada titular gestiona su propio vínculo. Esta spec agrega lo que el Administrador necesita para operar el bot sin entrar a @BotFather ni a la base de datos.

## Clarifications

### Session 2026-12-04

- Q: ¿Qué puede cambiar el Administrador del bot desde la aplicación? → A: Nombre visible, descripción, descripción corta y la lista de comandos del menú (métodos `setMyName`, `setMyDescription`, `setMyShortDescription`, `setMyCommands`/`deleteMyCommands`). El usuario `@` y el token solo se cambian en @BotFather y en `.env`.
- Q: ¿Puede el Administrador reactivar un vínculo inactivo? → A: No. Reactivar exige el consentimiento del titular (el bot solo escribe a quien lo inició): el titular genera un enlace nuevo. El Administrador solo puede desactivar.
- Q: ¿A quién se envía el mensaje de prueba? → A: A un vínculo activo elegido de la lista. Queda registrado en `envios` con tipo `prueba`, igual que la prueba de plantillas de la 018.
- Q: ¿Detener el long polling detiene las notificaciones? → A: No. Los avisos siguen saliendo por `sendMessage`; lo que se detiene es la recepción (vincular con `/start`, `/baja`, `/ayuda`, el botón «Darme de baja»). Al reiniciar el servidor el polling vuelve a arrancar.
- Q: ¿Qué permiso exige? → A: Uno nuevo, `telegram.administrar`, que la semilla asigna solo al Administrador.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar y editar el perfil del bot (Priority: P1) · HU-149

**Como** Administrador, **quiero** ver y editar el nombre y las descripciones del bot, **para** mantener la imagen de la discoteca en Telegram sin depender de @BotFather.

**Independent Test**: `GET /api/v1/telegram/bot` y `PUT /api/v1/telegram/bot` con un transporte simulado (`tests/botTelegram.test.js`) y contra el bot real.

**Acceptance Scenarios**:

1. **Given** un bot configurado, **When** abro la administración del bot, **Then** veo su usuario, enlace, nombre, descripción, descripción corta, comandos y el estado del long polling, consultados en vivo.
2. **Given** que cambio solo la descripción corta, **When** guardo, **Then** el sistema llama solo a `setMyShortDescription` y devuelve el perfil actualizado.
3. **Given** un nombre de más de 64 caracteres o un cuerpo sin campos editables, **When** guardo, **Then** recibo 422 con el detalle del campo y no se llama a Telegram.

---

### User Story 2 - Definir los comandos del bot (Priority: P1) · HU-150

**Como** Administrador, **quiero** definir los comandos que muestra el menú del bot, **para** que los clientes descubran `/baja` y `/ayuda` sin escribirlos.

**Acceptance Scenarios**:

1. **Given** una lista de comandos válidos, **When** la guardo, **Then** reemplaza la del bot (`setMyCommands`); la barra inicial `/` es opcional.
2. **Given** una lista vacía, **When** la guardo, **Then** el menú del bot queda vacío (`deleteMyCommands`).
3. **Given** un comando con mayúsculas o espacios, repetido o sin descripción, **When** guardo, **Then** recibo 422 con un detalle por campo (`comandos[i].comando`, `comandos[i].descripcion`).

---

### User Story 3 - Administrar los vínculos de todos los titulares (Priority: P1) · HU-151

**Como** Administrador, **quiero** ver quién tiene Telegram vinculado y poder desactivar un vínculo, **para** atender reclamos (cambio de teléfono, chat equivocado) y saber por qué canal sale cada aviso.

**Acceptance Scenarios**:

1. **Given** vínculos de usuarios y de clientes, **When** abro la lista, **Then** veo titular, tipo, usuario de Telegram, chat enmascarado (`***1234`), estado y fechas, paginados y filtrables por estado, tipo de titular y texto.
2. **Given** un vínculo activo, **When** lo desactivo con un motivo, **Then** queda inactivo, se registra en la bitácora y el siguiente aviso de ese titular sale por correo; repetirlo responde 409 y pedir `activo` responde 422.

---

### User Story 4 - Activar o detener la recepción de mensajes (Priority: P2) · HU-152

**Como** Administrador, **quiero** detener y reactivar el long polling, **para** pausar las respuestas del bot durante un mantenimiento sin reiniciar el servidor.

**Acceptance Scenarios**:

1. **Given** el polling activo, **When** lo detengo, **Then** la respuesta y el perfil informan `polling.activo = false`.
2. **Given** el polling detenido, **When** lo activo, **Then** vuelve a recibir mensajes (operación idempotente).
3. **Given** `activo` no booleano, **When** envío, **Then** recibo 422.

---

### User Story 5 - Enviar un mensaje de prueba (Priority: P2) · HU-153

**Como** Administrador, **quiero** enviar un mensaje de prueba a un chat vinculado, **para** confirmar que el canal funciona de punta a punta.

**Acceptance Scenarios**:

1. **Given** un vínculo activo, **When** envío un texto, **Then** llega por Telegram con el título «Mensaje de prueba» y queda en `envios` como `prueba`/`telegram`/`enviado` (201).
2. **Given** que el titular bloqueó el bot, **When** envío, **Then** recibo 409, el vínculo queda inactivo y el envío queda `fallido` con el motivo.
3. **Given** un vínculo inexistente o un texto vacío, **When** envío, **Then** recibo 404 o 422.

---

### User Story 6 - Historial de envíos por Telegram (Priority: P2) · HU-154

**Como** Administrador, **quiero** ver el historial de entregas por Telegram, **para** revisar fallas concretas (no solo los totales del monitor de la 018).

**Acceptance Scenarios**:

1. **Given** envíos registrados, **When** consulto el historial, **Then** veo fecha, tipo, cliente, destino enmascarado, estado y motivo, paginado y filtrable por canal (por defecto `telegram`), estado, tipo y fechas.
2. **Given** un canal inválido, **When** consulto, **Then** recibo 422.

### Edge Cases

- Si el bot no está configurado, todas las operaciones responden 503 (`API_EXTERNA_NO_DISPONIBLE`); las fallas de Telegram se traducen a 502/503/504 como en la 021.
- El `chat_id` completo nunca sale de la API: la lista y el historial lo muestran enmascarado (RNF-SEG-08).
- `getUpdates` espera hasta 25 s: detener el polling surte efecto cuando termina la espera en curso.
- Los cambios de perfil, comandos y polling, y la desactivación de vínculos, quedan en la bitácora (`modulo = notificaciones`, `entidad = bot_telegram | vinculo_telegram`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `GET /api/v1/telegram/bot` DEBE consultar en vivo `getMe`, `getMyName`, `getMyDescription`, `getMyShortDescription` y `getMyCommands` e informar también el estado del long polling.
- **FR-002**: `PUT /api/v1/telegram/bot` DEBE actualizar en Telegram solo los campos recibidos (`nombre` ≤ 64, `descripcion` ≤ 512, `descripcionCorta` ≤ 120).
- **FR-003**: `PUT /api/v1/telegram/bot/comandos` DEBE reemplazar la lista de comandos (máximo 100; comando `^[a-z0-9_]{1,32}$`, sin repetidos; descripción de 1 a 256) y borrar el menú si la lista está vacía.
- **FR-004**: `GET /api/v1/telegram/vinculos` DEBE listar todos los vínculos con su titular y el chat enmascarado, paginados (`page`, `limit`) y con filtros `estado`, `tipoTitular`, `q`.
- **FR-005**: `PATCH /api/v1/telegram/vinculos/:id/estado` DEBE permitir solo `inactivo` (422 si no), con `motivo` opcional (≤ 120); 409 si ya está inactivo; 404 si no existe.
- **FR-006**: `PATCH /api/v1/telegram/bot/polling` DEBE activar o detener el long polling con `{ activo: boolean }`.
- **FR-007**: `POST /api/v1/telegram/bot/mensajes` DEBE enviar `{ idVinculo, texto ≤ 1000 }` a un vínculo activo y registrar el envío (`tipo = prueba`); 409 si el vínculo está inactivo o el titular bloqueó el bot.
- **FR-008**: `GET /api/v1/telegram/envios` DEBE listar los envíos con filtros `canal` (por defecto `telegram`), `estado`, `tipo`, `desde`, `hasta`.
- **FR-009**: Todos los endpoints DEBEN exigir el permiso `telegram.administrar`.

### Key Entities

- **PerfilBot**: nombre, descripción, descripción corta y comandos del bot. Vive en Telegram; no se guarda.
- Se reutilizan **VinculoTelegram** y **Envio** (018).

## Success Criteria *(mandatory)*

- **SC-001**: El Administrador cambia la descripción y los comandos del bot desde la aplicación y los ve reflejados en Telegram sin usar @BotFather.
- **SC-002**: El 100 % de los endpoints tiene caso de éxito y de error en la colección Postman y pruebas Jest con el transporte simulado.
- **SC-003**: Ningún endpoint devuelve el `chat_id` completo ni el token del bot.

## Assumptions

- Una sola instancia del servidor: el estado del polling vive en memoria (igual que la caché de la 021).
- La pantalla correspondiente del frontend se especifica en `FRONTEND/specs/022-administracion-telegram/spec.md`.
