---
description: "Tareas de implementación — 002 Gestión de usuarios"
---

# Tasks: Gestión de usuarios

**Input**: `specs/002-gestion-usuarios/` (spec.md, plan.md, data-model.md, contracts/api.md). Rutas relativas a `BACKEND/`.

## Phase 1: Foundational

- [X] T001 `database/01_schema.sql`: `usuarios.nombre_usuario` (UNIQUE) y `usuarios.fecha_actualizacion`; registrar en `database/CAMBIOS.md`
- [X] T002 [P] `database/02_datos_prueba.sql`: `nombre_usuario` de los 6 usuarios semilla; permisos `usuarios.cambiar_estado` y `usuarios.reporte`
- [X] T003 [P] Utilidades compartidas: validadores (correo, entero, número, id, booleano, fecha, hora, rango de fechas, contraseña, formato json), `utils/consulta.js`, `respuesta.listado`
- [X] T004 `models/Usuario.js` (POO) y export en `models/index.js`; eliminar el stub `services/usuariosService.js`
- [X] T005 `routes/reporte.routes.js` montado en `/api/v1/reportes`

## Phase 2: HU-10 Registrar un usuario (P1) 🎯 MVP

- [X] T006 [US1] Pruebas HU-10: registro 201 con hash bcrypt; duplicados 409 por campo; política de contraseña 422; validaciones; 403 sin permiso
- [X] T007 [US1] `UsuarioService.crear` + `POST /usuarios`

## Phase 3: HU-11 Consultar usuarios (P1)

- [X] T008 [US2] Pruebas HU-11: búsqueda por nombre de usuario, correo e id; filtros; detalle sin contraseña; 404
- [X] T009 [US2] `UsuarioService.listar`, `obtenerPorId` + `GET /usuarios`, `GET /usuarios/:id`

## Phase 4: HU-13 Cambiar el estado (P1)

- [X] T010 [US4] Pruebas HU-13: inactivo → 401 y queda en el historial; masivo de 5 con exclusión propia; único Administrador → 409
- [X] T011 [US4] `cambiarEstado`, `cambiarEstadoMasivo`, `historial` + rutas `PATCH /usuarios/:id/estado`, `PATCH /usuarios/estado`, `GET /usuarios/:id/historial`

## Phase 5: HU-12 Actualizar (P2)

- [X] T012 [US3] Pruebas HU-12: correo y rol → 200 con fecha y bitácora; nombre de usuario no modificable → 422; correo duplicado → 409
- [X] T013 [US3] `UsuarioService.actualizar` + `PUT /usuarios/:id`

## Phase 6: HU-14 Reporte (P3)

- [X] T014 [US5] Pruebas HU-14: totales por rol; formato ≠ json y rango invertido → 422
- [X] T015 [US5] `UsuarioService.reporte` + `GET /reportes/usuarios`

## Phase 7: Polish

- [X] T016 Ajustar `tests/autorizacion.test.js` (inserción directa con `nombre_usuario`)
- [ ] T017 Pantallas del frontend (diferido)
