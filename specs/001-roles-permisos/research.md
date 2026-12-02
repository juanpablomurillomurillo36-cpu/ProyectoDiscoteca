# Research: Roles y permisos

Fase 0 de `/speckit.plan` para `specs/001-roles-permisos`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. `middleware/autenticacion.js` verifica el JWT y **en cada petición** recarga de la BD el u…

- **Decision**: `middleware/autenticacion.js` verifica el JWT y **en cada petición** recarga de la BD el usuario, su rol y los permisos activos del rol
- **Rationale**: FR-004 (los cambios aplican en la siguiente petición) y FR-006 / caso límite (rol inactivo → 403 inmediato)

## R2. Usuario inactivo o token inválido → 401; rol inactivo o permiso faltante → 403 «Acceso den…

- **Decision**: Usuario inactivo o token inválido → 401; rol inactivo o permiso faltante → 403 «Acceso denegado»
- **Rationale**: Constitución II (401 vs 403) y RNF-SEG-04

## R3. El módulo del permiso se **deriva** del nombre (`ventas.crear` → `ventas`) y se guarda en …

- **Decision**: El módulo del permiso se **deriva** del nombre (`ventas.crear` → `ventas`) y se guarda en `permisos.modulo`
- **Rationale**: FR-008 exige formato `modulo.accion` y módulo; derivarlo evita incoherencias

## R4. Roles base marcados con `roles.es_base = 1`

- **Decision**: Roles base marcados con `roles.es_base = 1`
- **Rationale**: RN-04 debe resistir un cambio de nombre del rol

## R5. `PUT /roles/:id/permisos` **reemplaza** el conjunto; la respuesta y la bitácora informan `…

- **Decision**: `PUT /roles/:id/permisos` **reemplaza** el conjunto; la respuesta y la bitácora informan `agregados` y `retirados`
- **Rationale**: HU-09 esc. 3 (no duplicar) y FR-014

## R6. Lista de permisos con ids repetidos → 422; ids inexistentes o inactivos → 422 con detalle …

- **Decision**: Lista de permisos con ids repetidos → 422; ids inexistentes o inactivos → 422 con detalle por id
- **Rationale**: Validación HU-01 «sin repetidos» y FR-013 «permisos activos»

## R7. 400 = petición mal formada (JSON inválido, cuerpo vacío, id de URL no numérico); 422 = val…

- **Decision**: 400 = petición mal formada (JSON inválido, cuerpo vacío, id de URL no numérico); 422 = validación de campos; 409 = duplicado o regla de negocio
- **Rationale**: Constitución II

## R8. FR-011 se exige doble: permiso `permisos.cambiar_estado` **y** rol Administrador

- **Decision**: FR-011 se exige doble: permiso `permisos.cambiar_estado` **y** rol Administrador
- **Rationale**: La spec dice «solo al Administrador» aunque el permiso se asigne a otro rol

## R9. FR-012: `utils/notificador.js` envía correo con nodemailer si `SMTP_HOST` está configurado…

- **Decision**: FR-012: `utils/notificador.js` envía correo con nodemailer si `SMTP_HOST` está configurado; si no, lo escribe en consola. El fallo del correo no revierte la inactivación
- **Rationale**: Desarrollo sin servidor SMTP; la notificación no es transaccional

## R10. Orden `?sort=nombre\

- **Decision**: Orden `?sort=nombre\
- **Rationale**: -nombre\

## R11. Búsqueda `?q` sin distinguir mayúsculas usando la colación `utf8mb4_0900_ai_ci`; también g…

- **Decision**: Búsqueda `?q` sin distinguir mayúsculas usando la colación `utf8mb4_0900_ai_ci`; también garantiza el `UNIQUE` sin mayúsculas
- **Rationale**: FR-001, FR-002

## R12. `npm run token -- <email>` firma un JWT de desarrollo para un usuario semilla

- **Decision**: `npm run token -- <email>` firma un JWT de desarrollo para un usuario semilla
- **Rationale**: Assumption de la spec hasta 003

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Validación con `ColectorErrores` propio en lugar de express-validator/Joi/Zod (Principio III) | Es el patrón del proyecto de referencia del curso y no agrega dependencias | Una librería obligaría a aprender otra API y rompería la consistencia con el estilo POO pedido |
| Frontend de las 9 pantallas diferido (Principio VII, rebanada vertical) | El equipo decidió construir la API primero | — |
