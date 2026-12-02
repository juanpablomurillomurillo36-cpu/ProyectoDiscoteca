---
description: "Tareas de implementación — 009 Control de entradas"
---

# Tasks: Control de entradas

- [X] T001 Schema: columnas nuevas en `ingresos` + índice; tablas `intentos_fallidos`, `config_aforo`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `qr.gestionar`, `ingresos.reporte`, `aforo.configurar`; Empleado con permisos de ingreso; aforo 300/90; ingresos de noches anteriores
- [X] T003 [P] `models/Ingreso.js` (reescrito, `nocheDe`); eliminar stub `ingresosService.js`
- [X] T004 [US4] Pruebas HU-58 (permitido, doble lectura, VIP prioritario, cada motivo de denegación, manual, noche anterior, aforo) + `registrarEntrada`, `suscribirEntrada`
- [X] T005 [US7] Pruebas HU-61 (alerta, configuración solo Administrador, salida) + `registrarSalida`, `ocupacion`, configuración de aforo
- [X] T006 [US1] Pruebas HU-55 + `registroRapido`
- [X] T007 [US2] Pruebas HU-56 (128 bits, lista, desactivar, regenerar) + `generarQr`, `cambiarEstadoQr`, `listarQr`
- [X] T008 [US3] Pruebas HU-57 + `consultarPorToken`
- [X] T009 [US5] Pruebas HU-59 + `listar`
- [X] T010 [US6] Pruebas HU-60 + `reporte`
- [X] T011 Resolver FR-014 (TBD-04, TBD-08) en la spec; ajustar la aserción de módulo de `tests/roles.test.js`
- [ ] T012 Pantalla de puerta (frontend, diferido)
