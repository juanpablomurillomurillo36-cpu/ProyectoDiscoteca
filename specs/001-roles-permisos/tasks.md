---
description: "Tareas de implementación — 001 Roles y permisos"
---

# Tasks: Roles y permisos

**Input**: `specs/001-roles-permisos/` (spec.md, plan.md, data-model.md, contracts/api.md)

**Tests**: obligatorios por la constitución (Principio VI). Cada historia tiene su `describe('HU-xx …')` con caso de éxito y de error.

## Format: `[ID] [P?] [Story] Description`

Rutas relativas a `BACKEND/`.

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Sacar `node_modules/` y `.env` del control de versiones y corregir `.gitignore`
- [X] T002 Mover spec-kit a la raíz, enmendar la constitución a v2.0.0 y mover `SRC/specs` → `specs/`
- [X] T003 Instalar dependencias (dotenv, helmet, jsonwebtoken, bcryptjs, nodemailer; jest y supertest como dev) y definir los scripts en `package.json`
- [X] T004 [P] `.env.example` documentado y `.env` local en formato `CLAVE=valor`

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T005 `database/01_schema.sql` con los cambios mínimos (roles.es_base, roles.fecha_actualizacion, permisos.modulo, permisos.fecha_creacion, tabla bitacora) y `database/CAMBIOS.md`
- [X] T006 [P] `database/02_datos_prueba.sql`: catálogo de permisos, 5 roles (3 base + Personal de ingreso + Supervisor) y un usuario por rol
- [X] T007 [P] `scripts/db.js` (reset de BD sin cliente mysql) y `scripts/generarToken.js`
- [X] T008 [P] `src/config/env.js`, `src/config/database.js` (pool, `ejecutar`, `obtenerUno`, `conTransaccion`)
- [X] T009 [P] `src/utils/` AppError, respuesta, mensajes, constants, validadores (`ColectorErrores`), formato, fechas, paginacion, notificador
- [X] T010 `src/middleware/` errorHandler (traducción de errores MySQL), logger, validarParametros
- [X] T011 `src/middleware/autenticacion.js`: `autenticar` (JWT y recarga de usuario, rol y permisos), `exigirPermiso`, `exigirRol` (RNF-SEG-04, FR-004, FR-006)
- [X] T012 `src/config/app.js` (helmet, cors, json, logger, `/api/v1`, 404, errores) y `src/index.js` (arranque y apagado ordenado)
- [X] T013 `src/routes/index.js` con `GET /api/v1` y `GET /api/v1/salud`
- [X] T014 [P] Modelos `src/models/Rol.js`, `Permiso.js`, `Bitacora.js`, `index.js`
- [X] T015 `src/services/bitacora.service.js` (registrar dentro de la transacción)
- [X] T016 Infraestructura de pruebas `tests/globalSetup.js`, `tests/setupEnv.js`, `tests/ayudantes.js`
- [X] T017 `tests/autorizacion.test.js`: 401 sin token, 403 sin permiso, 403 con rol inactivo, cambio de permisos efectivo en la siguiente petición

**Checkpoint**: `npm run dev` arranca y `GET /api/v1/salud` responde 200.

## Phase 3: HU-01 Registrar un rol (P1) 🎯 MVP

- [X] T018 [US1] Pruebas HU-01 en `tests/roles.test.js`: registro correcto (activo, fecha, permisos), nombre duplicado sin distinguir mayúsculas → 409, sin permisos → 422, permisos repetidos o inexistentes → 422
- [X] T019 [US1] `RolService.crear` (validación, RN-03, transacción rol + rol_permiso + bitácora)
- [X] T020 [US1] `RolController.crear` y `POST /roles` con `exigirPermiso('roles.crear')`

## Phase 4: HU-03 Actualizar un rol (P1)

- [X] T021 [US3] Pruebas HU-03: agregar `ventas.crear` → 200 y el usuario del rol obtiene el acceso; nombre duplicado → 409; sin permisos → 422
- [X] T022 [US3] `RolService.actualizar` (actualización parcial, `fecha_actualizacion`, bitácora con valores anterior y nuevo) y `PUT /roles/:id`

## Phase 5: HU-04 Cambiar el estado de un rol (P1)

- [X] T023 [US4] Pruebas HU-04: inactivar un rol sin usuarios activos → 200; rol base → 409; rol con usuarios activos → 409; mismo estado → 409; reactivar → 200
- [X] T024 [US4] `RolService.cambiarEstado` (RN-04) y `PATCH /roles/:id/estado`

## Phase 6: HU-09 Asociar permisos a un rol (P1)

- [X] T025 [US9] Pruebas HU-09: asociar `ingresos.registrar` e `ingresos.ver` a Personal de ingreso → persiste y queda auditado (agregados/retirados); lista vacía → 422; repetir un permiso ya asociado → no se duplica
- [X] T026 [US9] `RolService.asignarPermisos` (reemplazo, diferencia agregados/retirados, transacción + bitácora) y `PUT /roles/:id/permisos`

## Phase 7: HU-02 / HU-05 Consultar y listar roles (P2)

- [X] T027 [US2] Pruebas HU-02: `q=mese` y `q=MESE` encuentran Mesero; nombre inexistente → «No se encontró el rol»; detalle con permisos; id inexistente → 404; id no numérico → 400
- [X] T028 [US5] Pruebas HU-05: paginación de 10 en 10, `totalPermisos`, `totalUsuarios`, orden `sort=-nombre` y `sort=estado`; `sort` inválido → 422
- [X] T029 [US2][US5] `RolService.listar` / `obtenerPorId`, `GET /roles` y `GET /roles/:id`

## Phase 8: HU-06 Registrar permisos (P2)

- [X] T030 [US6] Pruebas HU-06 en `tests/permisos.test.js`: `puntos.canjear` → 201 activo con módulo `puntos`; duplicado → 409; formato inválido → 422; filtro `?modulo=roles`
- [X] T031 [US6] `PermisoService.crear` / `listar` / `modulos`, `PermisoController` y rutas `POST /permisos`, `GET /permisos`, `GET /permisos/modulos`

## Phase 9: HU-07 Matriz de permisos del rol (P2)

- [X] T032 [US7] Pruebas HU-07: matriz agrupada por módulo con `asignado` correcto; excluye permisos inactivos
- [X] T033 [US7] `RolService.matrizPermisos` y `GET /roles/:id/permisos`

## Phase 10: HU-08 Cambiar el estado de un permiso (P3)

- [X] T034 [US8] Pruebas HU-08: inactivar un permiso sin roles → 200 y se notifica (notificador simulado); permiso asociado → 409; usuario no Administrador con el permiso → 403
- [X] T035 [US8] `PermisoService.cambiarEstado` (RN-03, FR-011, FR-012) y `PATCH /permisos/:id/estado`

## Phase 11: Polish

- [X] T036 [P] `BACKEND/README.md` (instalación, scripts, endpoints, token de desarrollo)
- [X] T037 Eliminar los esqueletos vacíos `src/services/rolesService.js` y `permisosService.js` (reemplazados) y el contenido vacío previo de `src/config/app.js`
- [ ] T038 Pantallas de FRONTEND para HU-01..HU-09 (diferido: ver plan, Complexity Tracking)
- [X] T039 Colección Postman en `BACKEND/docs/postman/` (carpeta por spec, éxito + error, Newman: `npm run test:api`)

## Dependencies

Setup → Foundational → HU-01 → (HU-03, HU-04, HU-09 en paralelo) → HU-02/HU-05 → HU-06 → HU-07 → HU-08 → Polish.
