# Research: Integración con la API externa de Telegram

## R1. Canal externo

- **Decision**: Telegram Bot API.
- **Rationale**: gratuita, mensajes push inmediatos, botones en línea, fotos con descripción y HTTPS + JSON simple.
- **Alternatives considered**: WhatsApp Business (de pago, con plantillas aprobadas y verificación del negocio), SMS (costo por mensaje, sin botones) y solo correo (llega tarde y cae en spam).

## R2. Recepción de mensajes del bot

- **Decision**: *long polling* con `getUpdates` y `timeout=25`.
- **Rationale**: el servidor no tiene una URL pública con HTTPS, que es lo que exige un webhook. Un solo bucle atiende `/start`, `/baja`, los botones y el bloqueo del bot.
- **Alternatives considered**: webhook, que necesita dominio y certificado.

## R3. Cliente HTTP

- **Decision**: `fetch` nativo con `AbortSignal.timeout(TELEGRAM_TIMEOUT_MS)`.
- **Rationale**: no agrega dependencias (Principio VII) y el *timeout* se puede configurar.
- **Alternatives considered**: axios o `node-telegram-bot-api` (dependencias extra; la segunda trae su propio *polling* y oculta los errores).

## R4. Códigos de error de la API externa

- **Decision**: 502, 503 y 504 según el RFC 9110, como puerta de enlace hacia un servicio externo.
  - **502**: respuesta de error o inválida.
  - **503**: sin configurar, sin conexión, o el token es rechazado (401/404). El servicio no está disponible para este sistema, aunque Telegram esté en línea.
  - **504**: tiempo agotado.
- **Alternatives considered**:
  - 500 genérico: oculta la causa.
  - 409 para «bot sin configurar»: era lo que hacía la 018. No es una regla de negocio, por eso pasó a 503.

## R5. Caché

- **Decision**: `CacheTTL` en memoria, que solo guarda éxitos. Tiempo de vida de 60 s (`TELEGRAM_CACHE_SEGUNDOS`) para `getMe` y para el chat de cada correo; esta última se invalida al vincular, desvincular o bloquear.
- **Rationale**: el estado del bot casi no cambia. La consulta del chat por correo se repite en cada aviso del sistema.
- **Alternatives considered**: Redis (excesivo para una instancia) o no usar caché (una consulta a la base de datos y a Telegram por cada petición).

## R6. Prueba en vivo

- **Decision**: el script `scripts/probarTelegram.js` usa la BD de pruebas, apaga el correo y requiere interacción humana: pulsar «Iniciar» y el botón de baja.
- **Rationale**: las pruebas automáticas no deben depender de la red ni de Telegram, pero el criterio C5 pide demostrar la integración real.
- **Resultado (2026-11-28)**:
  - `getMe` respondió en 769 ms; la segunda consulta salió de la caché.
  - Vinculación del chat ***8085 (@Murillop374), aviso del sistema enviado (mensaje 4), campaña con foto enviada (mensaje 5) y baja por botón registrada con origen `telegram`.
  - Un *timeout* real de 1 ms dio **504**; un token inválido dio **503** (`Unauthorized`).
