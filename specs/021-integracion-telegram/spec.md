# Feature Specification: Integración con la API externa de Telegram

**Feature Branch**: `021-integracion-telegram` (sin rama propia: el equipo trabaja en `main`)

**Created**: 2026-11-28

**Status**: Implementada

**Input**: User description: "La API externa que agrega valor es la API de Telegram: usar la Telegram Bot API como canal de notificaciones de la discoteca (en lugar del correo), con el token en .env, timeout, respuestas 502/503/504 cuando falla, caché y prueba en vivo."

> Spec generada con `/speckit.specify` (plantilla resuelta con `.specify/scripts/powershell/resolve-template.ps1 spec-template`). Formaliza como spec propia la integración con la API externa que la 018 usa como canal; la 018 conserva las historias de negocio (campañas, cumpleaños, bajas) y esta spec, las del **consumo de la API externa**.

## Propuesta y valor agregado de la API externa *(C4)*

**API elegida**: Telegram Bot API (`https://api.telegram.org/bot<token>/<método>`), bot **@IbizaNightClubBot**.

**Problema**: las notificaciones del sistema (reservas, recordatorios, comprobantes, alertas de stock, promociones, cumpleaños) dependían del correo. El correo de una discoteca llega tarde o termina en la carpeta de spam, no permite responder con un botón, y un servidor SMTP propio cuesta configurarlo y mantenerlo.

**Propuesta**: usar Telegram como **canal principal** de todas las notificaciones (FR-013 de la 018), dejar el correo como respaldo y exponer el estado de la integración en vivo.

**Valor agregado para el negocio**

| Valor | Cómo lo aporta Telegram |
|---|---|
| Inmediatez | La notificación llega al teléfono en segundos, con aviso push. Es clave para avisos de la misma noche: reserva confirmada, aforo, pedido listo |
| Interacción | Los botones en línea permiten darse de baja con un toque, y los comandos `/baja` y `/ayuda` funcionan sin que el cliente entre a la aplicación |
| Contenido enriquecido | Envía fotos con descripción para promociones y eventos especiales, y enlaces a video |
| Costo | La Bot API es gratuita y no exige un servidor SMTP propio ni un proveedor de SMS |
| Privacidad | El bot solo escribe a quien lo inició, con el enlace de un solo uso; el `chat_id` no expone el número de teléfono |
| Medición | Cada envío queda con su `id_mensaje_telegram`, su estado y su motivo; el bloqueo del bot se detecta y desactiva el vínculo |
| Continuidad | Si Telegram falla o la persona no vinculó su cuenta, el sistema cae al correo sin perder el aviso (RN-38b) |

**Alternativas evaluadas**: WhatsApp Business API (de pago, con plantillas aprobadas por Meta y verificación del negocio), SMS (costo por mensaje, sin botones) y solo correo (llega tarde y cae en spam). Telegram es la única gratuita con botones y fotos que se integra con `fetch` sin dependencias nuevas.

## Clarifications

### Session 2026-11-28

- Q: ¿Quién crea el bot y dónde queda el token? → A: El equipo crea el bot con @BotFather y guarda `TELEGRAM_BOT_TOKEN` y `TELEGRAM_BOT_USERNAME` solo en `BACKEND/.env`, nunca en el repositorio ni en las respuestas.
- Q: ¿Cómo recibe el sistema los mensajes del bot: webhook o *long polling*? → A: *Long polling* (`getUpdates`), porque el servidor no tiene una URL pública con HTTPS.
- Q: ¿A quién notifica Telegram? → A: A todos (clientes, empleados y administradores) y para todos los avisos del sistema. Quien no vinculó su cuenta recibe el aviso por correo.
- Q: ¿Qué código HTTP responde la API cuando falla Telegram? → A: 502 si Telegram responde con error o con una respuesta inválida; 503 si no está configurado, no se puede alcanzar o rechaza el token; 504 si no responde dentro del tiempo límite.
- Q: ¿Cuánto espera y cuánto se guarda en caché? → A: Por defecto, `TELEGRAM_TIMEOUT_MS` = 10 000 ms y `TELEGRAM_CACHE_SEGUNDOS` = 60, ambos configurables en `.env`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar en vivo el estado del bot (Priority: P1) · HU-146

**Como** Administrador, **quiero** ver si el bot de Telegram está conectado y respondiendo, **para** saber si las notificaciones están saliendo por Telegram o por correo.

**Why this priority**: Sin bot disponible, toda la 018 cae al correo; el administrador necesita verlo de inmediato.

**Independent Test**: `GET /api/v1/telegram/estado` contra el bot real (`npm run telegram:probar`) y con un transporte simulado (`tests/telegramApi.test.js`).

**Acceptance Scenarios**:

1. **Given** un bot configurado, **When** consulto el estado, **Then** veo el usuario y el id del bot, su enlace, si el *long polling* está activo y la latencia de la consulta.
2. **Given** una consulta reciente, **When** vuelvo a consultar antes del tiempo de vida de la caché, **Then** la respuesta sale de la caché (`meta.cache.enCache = true`) sin llamar a Telegram; con `?fresco=true` la consulta va en vivo.

---

### User Story 2 - Recibir un error claro cuando falla la API externa (Priority: P1) · HU-147

**Como** consumidor de la API, **quiero** un código HTTP específico cuando la falla es de Telegram y no del sistema, **para** distinguirla de un error propio y reintentar cuando corresponda.

**Why this priority**: Un 500 genérico oculta la causa; con 502, 503 y 504 el frontend sabe qué mostrar y si conviene reintentar.

**Independent Test**: Simular cada falla de la API externa y verificar el código y el sobre `{ ok: false, error: { codigo, mensaje, detalles } }`.

**Acceptance Scenarios**:

1. **Given** Telegram responde con un error (5xx, 400) o con algo que no es JSON, **When** consulto, **Then** recibo **502** con `error.codigo = API_EXTERNA_ERROR`.
2. **Given** el bot no está configurado, Telegram no es alcanzable o rechaza el token, **When** consulto o pido mi enlace de vinculación, **Then** recibo **503** con `API_EXTERNA_NO_DISPONIBLE`.
3. **Given** Telegram no responde dentro del tiempo límite, **When** consulto, **Then** recibo **504** con `API_EXTERNA_TIEMPO_AGOTADO`.
4. **Given** una falla después de una consulta exitosa, **When** consulto sin `?fresco`, **Then** sigo recibiendo la última respuesta buena desde la caché.

---

### User Story 3 - No saturar ni bloquearse con la API externa (Priority: P2) · HU-148

**Como** Administrador, **quiero** que el sistema respete los límites de Telegram y no se quede esperando indefinidamente, **para** que una falla externa no deje colgadas las operaciones del local.

**Why this priority**: Telegram limita los envíos (error 429). Una llamada sin límite de tiempo bloquearía una venta o una reserva que envía un aviso.

**Independent Test**: Simular un 429 con `retry_after` y un *timeout* de la red real.

**Acceptance Scenarios**:

1. **Given** Telegram responde 429 con `retry_after`, **When** se envía un mensaje, **Then** el sistema espera ese tiempo y reintenta (hasta 3 veces) sin error para quien llama.
2. **Given** el 429 persiste, **When** se agotan los reintentos, **Then** la consulta responde 502 y un aviso del sistema cae al correo.
3. **Given** que la red no responde, **When** vence `TELEGRAM_TIMEOUT_MS`, **Then** la llamada se corta y se informa 504.

---

### Edge Cases

- Si el token es inválido o el bot fue eliminado (Telegram responde 401/404 a `getMe`), se responde 503 porque el servicio no está disponible para este sistema.
- La caché del chat de cada correo se invalida al vincular, desvincular o bloquear el bot, para que el siguiente aviso use el canal correcto.
- `getUpdates` espera hasta 25 s por diseño; su límite de tiempo es ese valor más `TELEGRAM_TIMEOUT_MS`.
- En las pruebas automáticas nunca se llama a Telegram: se usa un transporte simulado. La prueba en vivo es un script aparte.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE exponer `GET /api/v1/telegram/estado` (Administrador) que consulte en vivo `getMe` de la Bot API e informe bot, enlace, estado del *long polling* y latencia.
- **FR-002**: El sistema DEBE guardar en caché, durante `TELEGRAM_CACHE_SEGUNDOS`, el estado del bot y el chat asociado a cada correo, informar en `meta.cache` si la respuesta salió de la caché y permitir saltarla con `?fresco=true`.
- **FR-003**: El sistema DEBE traducir las fallas de la API externa a 502 (respuesta de error o inválida), 503 (sin configurar, inalcanzable o token rechazado) y 504 (tiempo agotado), con el sobre de error estándar y el detalle de Telegram en `error.detalles`.
- **FR-004**: Toda llamada a la Bot API DEBE tener un límite de tiempo configurable (`TELEGRAM_TIMEOUT_MS`, 10 000 ms por defecto).
- **FR-005**: El sistema DEBE reintentar ante un 429 respetando `retry_after`, hasta 3 veces.
- **FR-006**: El token del bot DEBE leerse solo de `.env` (`TELEGRAM_BOT_TOKEN`); nunca se devuelve, se registra en la bitácora ni se escribe en los logs.
- **FR-007**: El sistema DEBE ofrecer una prueba en vivo reproducible (`npm run telegram:probar`) contra el bot real: estado con caché, vinculación, aviso del sistema, campaña con foto y botón de baja.

### Key Entities

- **EstadoBot**: respuesta de `getMe` (id, usuario, nombre) más el estado del *long polling* y la latencia. Vive solo en la caché.
- **EntradaCache**: valor, momento en que se guardó y tiempo de vida; tiene contadores de aciertos y fallos.
- Se reutilizan de la 018: **VinculoTelegram**, **Envio** y **CodigoVinculacion**.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100 % de las fallas simuladas de la API externa devuelve el código esperado (502, 503 o 504) con el sobre de error.
- **SC-002**: Dentro del tiempo de vida de la caché, una segunda consulta de estado no llama a Telegram y responde en menos de 50 ms.
- **SC-003**: Ninguna petición de la API queda esperando más de `TELEGRAM_TIMEOUT_MS` (+25 s solo para el *long polling*) por culpa de Telegram.
- **SC-004**: La prueba en vivo contra el bot real completa sus pasos (vinculación, aviso, campaña y baja) sin errores.

## Assumptions

- La 018 ya implementa el canal (vinculación, campañas, avisos con respaldo por correo); esta spec agrega el estado en vivo, la caché, el *timeout* configurable y la traducción a 502/503/504.
- Una sola instancia del servidor: la caché en memoria es suficiente; con varias instancias se reemplazaría por Redis sin cambiar a quien la usa.
- Se usa `fetch` nativo de Node.js 20, sin dependencias nuevas para la integración.
