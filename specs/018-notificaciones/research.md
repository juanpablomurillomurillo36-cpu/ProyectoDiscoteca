# Research: Notificaciones

Fase 0 de `/speckit.plan` para `specs/018-notificaciones`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Un vínculo es de un `usuario` (cliente, empleado o administrador con cuenta) o de un `clie…

- **Decision**: Un vínculo es de un `usuario` (cliente, empleado o administrador con cuenta) o de un `cliente` sin cuenta, vinculado desde el mostrador con `POST /telegram/clientes/:id/vinculos`. Un chat pertenece a un solo titular y un titular tiene un solo chat activo
- **Rationale**: FR-000

## R2. El código tiene 32 hex, vence en 30 minutos y es de un solo uso; generar uno nuevo invalid…

- **Decision**: El código tiene 32 hex, vence en 30 minutos y es de un solo uso; generar uno nuevo invalida los anteriores. Solo se guarda su hash
- **Rationale**: FR-000, RNF-SEG-08

## R3. El canal se resuelve por correo: el vínculo del usuario o empleado con ese correo, o el de…

- **Decision**: El canal se resuelve por correo: el vínculo del usuario o empleado con ese correo, o el del cliente (directo o por su cuenta). Telegram si hay vínculo y bot; si no, correo; si no hay ninguno, omitido. Todo queda en `envios` (`tipo='sistema'` para los avisos transversales)
- **Rationale**: FR-013, RN-38b

## R4. Telegram 403 deja el envío fallido («El usuario bloqueó el bot») sin respaldo inmediato y …

- **Decision**: Telegram 403 deja el envío fallido («El usuario bloqueó el bot») sin respaldo inmediato y desactiva el vínculo, y el siguiente aviso usa el correo. Con 429 se espera `retry_after` (máximo 3 reintentos). Con otro error se envía al correo con el motivo
- **Rationale**: FR-002, SC-003, casos límite

## R5. Long polling: `getUpdates` con `timeout=25`; la pausa `TELEGRAM_POLLING_SEGUNDOS` solo se …

- **Decision**: Long polling: `getUpdates` con `timeout=25`; la pausa `TELEGRAM_POLLING_SEGUNDOS` solo se aplica tras un error. El bot atiende `/start <código>`, `/start`, `/baja`, `/ayuda`, el botón `baja:<tipo>` y `my_chat_member`=`kicked` (bloqueo). `procesarActualizacion()` es la unidad que se prueba
- **Rationale**: FR-014

## R6. Bajas por tipo (`promocion`, `evento`, `cumpleanos`) en `suscripciones_cliente`; sin fila …

- **Decision**: Bajas por tipo (`promocion`, `evento`, `cumpleanos`) en `suscripciones_cliente`; sin fila significa suscrito. Promociones y eventos exigen además `acepta_promociones`. Marcar promoción o evento en el perfil activa `acepta_promociones` (consentimiento expreso)
- **Rationale**: RN-36, RNF-PRI-01

## R7. El enlace de baja del correo lleva un token HMAC (`JWT_SECRET`) con cliente y tipo, sin es…

- **Decision**: El enlace de baja del correo lleva un token HMAC (`JWT_SECRET`) con cliente y tipo, sin estado ni sesión, y se procesa con `POST /suscripciones/baja?token`. Apunta a `APP_URL/baja?token=…` (página pública del frontend)
- **Rationale**: FR-012, RNF-PRI-04

## R8. Lista = clientes que cumplen **todos** los criterios (`categoria`, `nivelVip`, `soloVip`, …

- **Decision**: Lista = clientes que cumplen **todos** los criterios (`categoria`, `nivelVip`, `soloVip`, `ciudad`, `genero`) **o** son miembros manuales. Sin lista se envía a todos los elegibles. Los miembros no elegibles quedan omitidos con la razón: inactivo, sin autorización o dado de baja
- **Rationale**: FR-010, SC-002

## R9. Una campaña tiene título y cuerpo propios o copiados de una plantilla activa de su tipo (o…

- **Decision**: Una campaña tiene título y cuerpo propios o copiados de una plantilla activa de su tipo (o `general`). Las variables son `{{nombre}}`, `{{fecha}}`, `{{hora}}`, `{{cupon}}`, `{{beneficio}}` y `{{evento}}`; cualquier otra → 422. El texto va con `parse_mode=HTML` escapado y recortado a 4096 caracteres (1024 en una foto)
- **Rationale**: FR-001, FR-007

## R10. Campaña de evento: requiere `idEvento` vigente y el permiso `notificaciones.eventos` (Admi…

- **Decision**: Campaña de evento: requiere `idEvento` vigente y el permiso `notificaciones.eventos` (Administrador). Si el cuerpo no incluye el nombre del evento, se agrega una línea con nombre, fecha y hora. La imagen es la propia o la del evento; el video va como botón URL en Telegram o como enlace en el correo
- **Rationale**: FR-004

## R11. Estados de la campaña: `programada ⇄ pausada → cancelada`; `enviando` es interno y `enviad…

- **Decision**: Estados de la campaña: `programada ⇄ pausada → cancelada`; `enviando` es interno y `enviada` es final para las de recurrencia `ninguna`. Una recurrente vuelve a `programada` con la siguiente fecha posterior a la actual. El programador revisa cada minuto. `POST /campanas/:id/envio` la envía ya
- **Rationale**: FR-001

## R12. Cumpleaños: la configuración (`activo`, `hora` 10:00, plantilla, cupón y beneficio) está e…

- **Decision**: Cumpleaños: la configuración (`activo`, `hora` 10:00, plantilla, cupón y beneficio) está en `config_cumpleanos`. El proceso corre una vez al día después de la hora y felicita a cada cliente una sola vez por año. El 28 de febrero de un año no bisiesto incluye a los nacidos el 29. Los que no tienen canal quedan omitidos; los que no tienen fecha de nacimiento se cuentan en el resumen
- **Rationale**: FR-005, FR-006

## R13. Una plantilla usada por campañas abiertas o por el cumpleaños no se elimina (409: «inactív…

- **Decision**: Una plantilla usada por campañas abiertas o por el cumpleaños no se elimina (409: «inactívela»). Una lista usada por campañas no se elimina (409). La plantilla de prueba se envía al Telegram o correo de quien la edita
- **Rationale**: FR-007, FR-008

## R14. Monitor: agrupado por campaña, con los envíos sin campaña agrupados por tipo. Muestra los …

- **Decision**: Monitor: agrupado por campaña, con los envíos sin campaña agrupados por tipo. Muestra los enviados por Telegram y por correo, los fallidos con su motivo y los omitidos, e indica cuando el bot no está configurado
- **Rationale**: FR-009

## R15. Importar y exportar listas en JSON (por documentos o ids, informando los que no existen)

- **Decision**: Importar y exportar listas en JSON (por documentos o ids, informando los que no existen)
- **Rationale**: FR-011, decisión del equipo

## R16. Los avisos de la 015 registran el canal real con `notificador.canalPara()`

- **Decision**: Los avisos de la 015 registran el canal real con `notificador.canalPara()`
- **Rationale**: FR-013

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Envío fuera de transacción | La red no puede bloquear filas | El reclamo condicional evita envíos dobles |
| Monitor, importación y exportación solo JSON | Decisión del equipo | — |
