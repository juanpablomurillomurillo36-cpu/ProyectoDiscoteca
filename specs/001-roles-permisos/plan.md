# Implementation Plan: Roles y permisos

**Branch**: `001-roles-permisos` | **Date**: 2026-11-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-roles-permisos/spec.md`

## Summary

API REST para administrar roles y permisos (HU-01 a HU-09): CRUD de roles con al menos un permiso, catálogo de permisos `modulo.accion`, matriz de permisos por rol, cambios de estado con reglas RN-01/RN-03/RN-04 y auditoría de cada cambio en una bitácora transversal. Esta spec también monta la **base del backend** que reutilizarán las demás: configuración, conexión MySQL, sobre de respuesta, manejo de errores, verificación de JWT y autorización por permiso.

Enfoque técnico: Express 5 + mysql2 sin ORM, POO con encapsulamiento (models / services / controllers / routes) según la constitución v2.0.0. Esta spec **verifica** tokens JWT, pero no los emite. El inicio de sesión llega en `003-gestion-acceso`. Mientras tanto se usa `npm run token` (ver Assumptions de la spec).

## Technical Context

**Language/Version**: JavaScript (CommonJS), Node.js 20 LTS o superior (probado en 24)

**Primary Dependencies**: express 5, mysql2, cors, helmet, morgan, dotenv, jsonwebtoken, bcryptjs, nodemailer

**Storage**: MySQL 8 (`DB_NAME`, por defecto `discoteca`; pruebas en `DB_NAME_TEST`)

**Testing**: Jest + Supertest contra una BD de pruebas real que se recrea en cada ejecución (`tests/globalSetup.js`)

**Target Platform**: servidor Node en Windows/Linux

**Project Type**: web-service (API REST); el frontend vanilla va en `FRONTEND/` y no forma parte de este plan

**Performance Goals**: listados < 300 ms con 100 roles / 500 permisos (escala de una discoteca)

**Constraints**: consultas parametrizadas; transacción en todo cambio que toque rol + rol_permiso + bitácora

**Scale/Scope**: 11 endpoints, 3 tablas existentes + 1 nueva (`bitacora`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumplimiento en este plan | Estado |
|---|---|---|
| I. Spec manda | Cada endpoint, regla y prueba referencia HU/FR/RN; no se agregan reglas fuera de la spec (decisiones abiertas en *Decisiones*) | ✅ |
| II. POO en capas | `models/Rol.js`, `Permiso.js`, `Bitacora.js` con `#privados`; `services/*.service.js`; `controllers/*.controller.js`; `routes/*.routes.js`; sobre `{ ok, mensaje, datos, meta, error }`; rutas `/api/v1/roles`, `/api/v1/permisos`, `PATCH …/estado` | ✅ |
| III. Seguridad | JWT Bearer + `exigirPermiso()` con denegación por defecto en todas las rutas; helmet; CORS por `CORS_ORIGIN`; validación en servidor; SQL parametrizado | ✅ (inicio de sesión y límite de intentos → 003) |
| IV. Integridad | Mínimo cambio al schema (ver `data-model.md` y `database/CAMBIOS.md`); transacciones; `bitacora` transversal; cada RN con prueba de éxito y de rechazo | ✅ |
| V. Frontend vanilla | Fuera del alcance de este plan (API primero); las pantallas de la spec se implementan en una iteración de FRONTEND | ⚠️ diferido |
| VI. Pruebas | Jest + Supertest: un `describe` por historia (`HU-xx`) con caso de éxito y error; datos semilla con ≥ 5 registros y un usuario por rol | ✅ |
| VII. Simplicidad | Dependencias dentro de la lista permitida; validación propia (ver Complexity Tracking) | ✅ |

**Re-check tras el diseño (Fase 1)**: sin violaciones nuevas.

## Decisiones (research)

| # | Decisión | Motivo | Alternativa descartada |
|---|---|---|---|
| D1 | `middleware/autenticacion.js` verifica el JWT y **en cada petición** recarga de la BD el usuario, su rol y los permisos activos del rol | FR-004 (los cambios aplican en la siguiente petición) y FR-006 / caso límite (rol inactivo → 403 inmediato) | Guardar permisos dentro del token: no se reflejarían hasta que expire |
| D2 | Usuario inactivo o token inválido → 401; rol inactivo o permiso faltante → 403 «Acceso denegado» | Constitución II (401 vs 403) y RNF-SEG-04 | — |
| D3 | El módulo del permiso se **deriva** del nombre (`ventas.crear` → `ventas`) y se guarda en `permisos.modulo` | FR-008 exige formato `modulo.accion` y módulo; derivarlo evita incoherencias | Pedir el módulo como campo aparte: podría contradecir el nombre |
| D4 | Roles base marcados con `roles.es_base = 1` | RN-04 debe resistir un cambio de nombre del rol | Comparar por nombre: se rompe si se renombra |
| D5 | `PUT /roles/:id/permisos` **reemplaza** el conjunto; la respuesta y la bitácora informan `agregados` y `retirados` | HU-09 esc. 3 (no duplicar) y FR-014 | Endpoints de agregar/quitar individual: más rutas sin necesidad |
| D6 | Lista de permisos con ids repetidos → 422; ids inexistentes o inactivos → 422 con detalle por id | Validación HU-01 «sin repetidos» y FR-013 «permisos activos» | Deduplicar en silencio: oculta errores del cliente |
| D7 | 400 = petición mal formada (JSON inválido, cuerpo vacío, id de URL no numérico); 422 = validación de campos; 409 = duplicado o regla de negocio | Constitución II | El proyecto de referencia usa 400 para todo |
| D8 | FR-011 se exige doble: permiso `permisos.cambiar_estado` **y** rol Administrador | La spec dice «solo al Administrador» aunque el permiso se asigne a otro rol | Solo permiso |
| D9 | FR-012: `utils/notificador.js` envía correo con nodemailer si `SMTP_HOST` está configurado; si no, lo escribe en consola. El fallo del correo no revierte la inactivación | Desarrollo sin servidor SMTP; la notificación no es transaccional | Bloquear la operación si falla el correo |
| D10 | Orden `?sort=nombre\|-nombre\|estado\|-estado` (por defecto `nombre`) | FR-007 | — |
| D11 | Búsqueda `?q` sin distinguir mayúsculas usando la colación `utf8mb4_0900_ai_ci`; también garantiza el `UNIQUE` sin mayúsculas | FR-001, FR-002 | `LOWER()` en cada consulta |
| D12 | `npm run token -- <email>` firma un JWT de desarrollo para un usuario semilla | Assumption de la spec hasta 003 | Endpoint de login provisional |

## Project Structure

### Documentation (this feature)

```text
specs/001-roles-permisos/
├── spec.md
├── plan.md              # este archivo
├── data-model.md        # tablas, cambios y modelos POO
├── contracts/api.md     # contrato REST de los 11 endpoints
├── quickstart.md        # cómo levantar y probar
└── tasks.md             # tareas (/speckit.tasks)
```

### Source Code (repository root)

```text
BACKEND/
├── package.json                  # scripts start, dev, test, db:reset, db:reset:test, token
├── .env.example
├── database/
│   ├── 01_schema.sql             # schemadatabases.sql + cambios mínimos
│   ├── 02_datos_prueba.sql       # semilla
│   └── CAMBIOS.md
├── scripts/
│   ├── db.js                     # recrea la BD y ejecuta los .sql (no requiere cliente mysql)
│   └── generarToken.js
├── src/
│   ├── index.js                  # ciclo de vida del servidor
│   ├── config/{env.js, database.js, app.js}
│   ├── middleware/{errorHandler.js, logger.js, validarParametros.js, autenticacion.js}
│   ├── utils/{AppError.js, respuesta.js, mensajes.js, constants.js, validadores.js, formato.js, fechas.js, paginacion.js, notificador.js}
│   ├── models/{Rol.js, Permiso.js, Bitacora.js, index.js}
│   ├── services/{rol.service.js, permiso.service.js, bitacora.service.js}
│   ├── controllers/{rol.controller.js, permiso.controller.js}
│   └── routes/{index.js, rol.routes.js, permiso.routes.js}
└── tests/
    ├── globalSetup.js, setupEnv.js, ayudantes.js
    ├── roles.test.js             # HU-01..HU-05, HU-07, HU-09
    ├── permisos.test.js          # HU-06, HU-08
    └── autorizacion.test.js      # RNF-SEG-04, FR-004, FR-006
```

**Structure Decision**: un solo backend en `BACKEND/` con la estructura POO de la constitución v2.0.0. Los modelos y servicios existentes de los demás módulos (escritos antes de este plan, con setters `setX()`) se migran al nuevo estilo dentro de su propia spec. En esta spec solo se reescriben `Rol` y `Permiso` y se eliminan `rolesService.js` y `permisosService.js`, que estaban vacíos.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Validación con `ColectorErrores` propio en lugar de express-validator/Joi/Zod (Principio III) | Es el patrón del proyecto de referencia del curso y no agrega dependencias | Una librería obligaría a aprender otra API y rompería la consistencia con el estilo POO pedido |
| Frontend de las 9 pantallas diferido (Principio VII, rebanada vertical) | El equipo decidió construir la API primero | — |
