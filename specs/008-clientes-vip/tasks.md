---
description: "Tareas de implementación — 008 Clientes VIP"
---

# Tasks: Clientes VIP

- [X] T001 Schema: tablas `niveles_vip`, `clientes_vip`, `adjuntos_vip`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `clientes_vip.*`, `niveles_vip.gestionar`; 5 niveles, 3 clientes nuevos y 5 condiciones VIP
- [X] T003 [P] Modelos `NivelVip`, `ClienteVip`
- [X] T004 [US6] Pruebas HU-54 (alta solo Administrador, validaciones, nivel con VIP activos, `beneficiosDe`) + CRUD de niveles
- [X] T005 [US1] Pruebas HU-49 (registro, adjunto, cliente nuevo con validaciones, duplicado, cliente o nivel inactivo) + `crear`, `agregarAdjunto`
- [X] T006 [US2] Pruebas HU-50 + `listar`, `obtenerDetalle`
- [X] T007 [US3] Pruebas HU-51 + `actualizar`
- [X] T008 [US4] Pruebas HU-52 y caso límite de vencimiento + `cambiarEstado`, `expirarVencidas` (también cada hora en `index.js`)
- [X] T009 [US5] Pruebas HU-53 + `reporte`
- [X] T010 Resolver FR-009 (TBD-05) en la spec
- [ ] T011 Pantallas del frontend (diferido)
