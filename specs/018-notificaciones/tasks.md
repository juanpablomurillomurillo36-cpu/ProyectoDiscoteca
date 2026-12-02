---
description: "Tareas de implementación — 018 Notificaciones (Telegram)"
---

# Tasks: Notificaciones

- [X] T001 Schema: tablas `vinculos_telegram`, `codigos_vinculacion`, `plantillas_mensaje`, `listas_destinatarios`, `lista_cliente`, `campanas`, `envios`, `suscripciones_cliente` y `config_cumpleanos`; `CAMBIOS.md`
- [X] T002 [P] Seed: 7 permisos (módulos `notificaciones` y `telegram`), plantillas, configuración de cumpleaños, listas, vínculos ficticios, una baja, 2 campañas y 4 envíos
- [X] T003 [P] `config/env.js` (`telegram.*`) y `.env.example`; `utils/telegram.js` (cliente `fetch` con reintento ante 429 y transporte inyectable para pruebas)
- [X] T004 `utils/notificador.js`: `entregar()` (Telegram → correo → omitido), `registrar()`, `enviar()` transversal (FR-013) y `canalPara()` (015)
- [X] T005 [P] Modelos `VinculoTelegram`, `PlantillaMensaje`, `ListaDestinatarios`, `Campana`, `Envio`
- [X] T006 [US0] Pruebas HU-132b + `telegram.service` (enlace, `/start`, código inválido o vencido, desvincular, bloqueo, cliente sin cuenta, polling)
- [X] T007 Pruebas FR-013 (canal transversal, 403, 429, otro error, omitido)
- [X] T008 [US6] Pruebas HU-131 + `lista.service` (criterios, manuales, importar y exportar)
- [X] T009 [US4] Pruebas HU-129 + `plantilla.service` (variables, duplicar, en uso, prueba)
- [X] T010 [US1] Pruebas HU-126 + `campana.service` (recurrente, botón de baja, respaldo, omitidos, lista vacía, estados)
- [X] T011 [US2] Pruebas HU-127 (foto, datos del evento, video, permiso)
- [X] T012 [US3] Pruebas HU-128 + `cumpleanos.service` (configuración, omitidos, una vez al año, 29 de febrero)
- [X] T013 [US7] Pruebas HU-132 + `suscripcion.service` (botón, `/baja`, token del correo, perfil)
- [X] T014 [US5] Pruebas HU-130 (monitor por campaña y canal, sin bot)
- [X] T015 Programador cada minuto (campañas y cumpleaños) y long polling en `index.js`; `exigirAlgunPermiso` en el middleware
- [ ] T016 Pantallas del frontend: Mi perfil › Telegram, Notificaciones y la página pública de baja (diferido)
