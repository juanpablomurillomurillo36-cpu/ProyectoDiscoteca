# Research: Clientes y categorías de clientes

Fase 0 de `/speckit.plan` para `specs/007-clientes`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan `primer_nombre`…`segundo_apellido`, `documento`, `email`, `puntos_acumulados`…

- **Decision**: Se conservan `primer_nombre`…`segundo_apellido`, `documento`, `email`, `puntos_acumulados` (→ `saldoPuntos`) y el ENUM `activo/inactivo` de categorías (la spec dice activa/inactiva)
- **Rationale**: Mínimo cambio

## R2. Se agregan `id_usuario` (UNIQUE), `tipo_documento`, `direccion`, `ciudad`, `genero`, `acep…

- **Decision**: Se agregan `id_usuario` (UNIQUE), `tipo_documento`, `direccion`, `ciudad`, `genero`, `acepta_datos`, `acepta_promociones`, fechas; `email` pasa a UNIQUE
- **Rationale**: FR-005, FR-012, FR-013

## R3. Tabla `codigos_qr` creada aquí (la 009 agrega regenerar/desactivar)

- **Decision**: Tabla `codigos_qr` creada aquí (la 009 agrega regenerar/desactivar)
- **Rationale**: FR-007 y RN-16 comparten entidad

## R4. Registro en línea en `POST /auth/registro`: crea el usuario con rol Cliente, categoría «Ge…

- **Decision**: Registro en línea en `POST /auth/registro`: crea el usuario con rol Cliente, categoría «General», nombre de usuario derivado del correo, registra el acceso `registro`, envía bienvenida y devuelve QR y token de sesión
- **Rationale**: HU-47 «veo mi código QR»

## R5. Si existe ficha con el documento y sin usuario → se vincula; si ya tiene usuario → 409

- **Decision**: Si existe ficha con el documento y sin usuario → se vincula; si ya tiene usuario → 409
- **Rationale**: FR-013

## R6. El correo es único entre clientes y usuarios; al cambiarlo en una ficha con cuenta se actu…

- **Decision**: El correo es único entre clientes y usuarios; al cambiarlo en una ficha con cuenta se actualiza también el usuario
- **Rationale**: Login por correo

## R7. `DELETE /clientes/:id` y `DELETE /categorias-clientes/:id` = inactivación lógica (204)

- **Decision**: `DELETE /clientes/:id` y `DELETE /categorias-clientes/:id` = inactivación lógica (204)
- **Rationale**: Constitución II

## R8. Perfil: editables `direccion, telefono, correo, ciudad, genero, aceptaPromociones`; `numer…

- **Decision**: Perfil: editables `direccion, telefono, correo, ciudad, genero, aceptaPromociones`; `numeroDocumento`, `tipoDocumento` y `fechaNacimiento` → 422
- **Rationale**: FR-014

## R9. Edad con `fechas.edadEn()` en la zona del servidor; quien cumple 18 hoy se admite

- **Decision**: Edad con `fechas.edadEn()` en la zona del servidor; quien cumple 18 hoy se admite
- **Rationale**: Caso límite

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| QR sin imagen PNG/PDF y reporte JSON | Decisión del equipo «solo JSON» | qrcode/pdfkit fuera de la lista |
