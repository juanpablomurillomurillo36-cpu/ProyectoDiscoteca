---
description: "Tareas de implementación — 013 Reservas"
---

# Tasks: Reservas

- [X] T001 Schema: tabla `espacios`; columnas nuevas y estado `cumplida` en `reservas`, UNIQUE `codigo_qr`, índice; `detalle_reserva.descuento`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `espacios.*`, `reservas.*`, `reservas.propias` (rol Cliente, en lugar de `reservas.crear`/`reservas.ver`); 6 espacios, 5 reservas con detalle
- [X] T003 [P] Modelos `Espacio`, `Reserva` (reescrito), `DetalleReserva`; eliminar stub `reservasService.js`
- [X] T004 [US1] Pruebas HU-81 + CRUD de espacios y confirmación de inactivación
- [X] T005 [US2] Pruebas HU-82 (pendiente con código, ocupado y capacidad con sugerencias, concurrencia, hora pasada, cliente nuevo, descuento VIP) + `crear`, `disponibles`
- [X] T006 [US3] Pruebas HU-83 + `listar`
- [X] T007 [US4] Pruebas HU-84 + `actualizar`
- [X] T008 [US5] Pruebas HU-85 (correo, cumplida automática con el ingreso) + `cambiarEstado`, `marcarCumplidas` suscrito a la 009
- [X] T009 [US6] Pruebas HU-86 + `eliminar`
- [X] T010 [US7] Pruebas HU-87 + `reporte`
- [X] T011 [US8] Pruebas HU-88 (disponibilidad, reserva propia, solo propias, cancelación ≥ 2 h) + rutas `/clientes/me/reservas`
- [X] T012 Semilla de ingresos con noches de al menos 2 días atrás (no afectan la noche actual aunque se pruebe de madrugada)
- [ ] T013 Pantallas del frontend (diferido)
