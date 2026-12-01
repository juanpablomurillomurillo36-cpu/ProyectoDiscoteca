---
description: "Tareas de implementación — 019 Programa de puntos"
---

# Tasks: Programa de puntos

- [X] T001 Schema: `clientes.fecha_actualizacion_puntos`; tablas `reglas_puntos`, `recompensas` y `movimientos_puntos`; `CAMBIOS.md`
- [X] T002 [P] Seed: 5 permisos `programa_puntos.*` (Empleado: consultar y canjear), reglas (TBD-07), 5 recompensas y saldos iniciales como ajuste
- [X] T003 [P] Modelos `ReglaPuntos`, `Recompensa`, `MovimientoPuntos`
- [X] T004 [US1] Pruebas HU-133 + reglas (única activa, validaciones, la regla por producto prevalece)
- [X] T005 [US2] Pruebas HU-134 + recompensas (coherencia por tipo, stock, perfil del cliente)
- [X] T006 [US4] Pruebas HU-136 + ganchos `suscribirPago`/`suscribirAnulacion` (017) y `suscribirEntrada` (009); comprobante con saldo
- [X] T007 [US3] Pruebas HU-135 + saldo, búsqueda y movimientos
- [X] T008 [US5] Pruebas HU-137 + canje (errores específicos, stock, concurrencia, reversión parcial)
- [X] T009 [US6] Pruebas HU-138 + reporte
- [X] T010 [US7] Pruebas HU-139 + mis puntos
- [X] T011 SC-001 (saldo = kardex) sobre todos los clientes; resolver FR-011; prueba de ganchos de `ventas.test.js` con línea base
- [ ] T012 Pantallas del frontend (diferido)
