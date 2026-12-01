# Research: Gestión de usuarios

Fase 0 de `/speckit.plan` para `specs/002-gestion-usuarios`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan `primer_nombre`, `segundo_nombre`, `primer_apellido`, `segundo_apellido` y `e…

- **Decision**: Se conservan `primer_nombre`, `segundo_nombre`, `primer_apellido`, `segundo_apellido` y `email`; la API expone `nombreCompleto` calculado y `correo`
- **Rationale**: Mínimo cambio: la spec pide `nombre_completo` y `correo`, que ya existen con otro nombre

## R2. `HistorialUsuario` = bitácora transversal con `entidad = 'usuario'`, expuesta en `GET /usu…

- **Decision**: `HistorialUsuario` = bitácora transversal con `entidad = 'usuario'`, expuesta en `GET /usuarios/:id/historial`
- **Rationale**: Constitución IV (bitácora única); evita una tabla duplicada

## R3. El cambio masivo (`PATCH /usuarios/estado`) procesa cada usuario en su propia transacción …

- **Decision**: El cambio masivo (`PATCH /usuarios/estado`) procesa cada usuario en su propia transacción y devuelve `{ id, ok, mensaje }` por usuario
- **Rationale**: HU-13 esc. 2 «veo el resultado por usuario»: un fallo no deshace los demás

## R4. El propio usuario se excluye del cambio masivo con el mensaje «No puede cambiar su propio …

- **Decision**: El propio usuario se excluye del cambio masivo con el mensaje «No puede cambiar su propio estado en un cambio masivo»
- **Rationale**: Caso límite de la spec

## R5. FR-005 también impide **cambiar de rol** al único Administrador activo

- **Decision**: FR-005 también impide **cambiar de rol** al único Administrador activo
- **Rationale**: Quitarle el rol tiene el mismo efecto que inactivarlo (quedarse sin Administrador)

## R6. Enviar `nombreUsuario` en `PUT` → 422 «El nombre de usuario no se puede modificar»

- **Decision**: Enviar `nombreUsuario` en `PUT` → 422 «El nombre de usuario no se puede modificar»
- **Rationale**: HU-12 esc. 2

## R7. El reporte (HU-14) se entrega en JSON; `?formato` distinto de `json` → 422

- **Decision**: El reporte (HU-14) se entrega en JSON; `?formato` distinto de `json` → 422
- **Rationale**: Decisión del equipo: exportaciones PDF/CSV en el frontend

## R8. El correo se guarda en minúsculas; la colación `_ci` hace que los `UNIQUE` no distingan ma…

- **Decision**: El correo se guarda en minúsculas; la colación `_ci` hace que los `UNIQUE` no distingan mayúsculas
- **Rationale**: RN-05

## R9. Permisos nuevos `usuarios.cambiar_estado` y `usuarios.reporte`

- **Decision**: Permisos nuevos `usuarios.cambiar_estado` y `usuarios.reporte`
- **Rationale**: Denegación por defecto por acción

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Frontend diferido | El equipo construye la API primero | — |
| Reporte solo JSON (FR-006 pide PDF/CSV) | Decisión del equipo: sin dependencias de generación de archivos | pdfkit/exceljs fuera de la lista permitida |
