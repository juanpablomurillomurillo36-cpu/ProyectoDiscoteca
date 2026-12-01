# Research: Proveedores

Fase 0 de `/speckit.plan` para `specs/004-proveedores`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan `nombre` (razón social), `nit` (número de documento) y `email` (correo); se a…

- **Decision**: Se conservan `nombre` (razón social), `nit` (número de documento) y `email` (correo); se agregan `tipo_documento`, `nombre_contacto`, `tipo_producto`, fechas y el estado `suspendido`
- **Rationale**: Mínimo cambio

## R2. `POST /proveedores/:id/documentos` registra la **referencia** del soporte (`tipo`, `url`, …

- **Decision**: `POST /proveedores/:id/documentos` registra la **referencia** del soporte (`tipo`, `url`, `nombreArchivo`, `tamanoBytes`); el formato se deduce de la extensión y se validan PDF/JPG/PNG y ≤ 5 MB
- **Rationale**: Decisión del equipo «solo JSON»: la API no recibe archivos binarios; el frontend o un almacenamiento externo los aloja

## R3. HistorialProveedor = `bitacora` (`entidad = 'proveedor'`) con solo los campos que cambiaro…

- **Decision**: HistorialProveedor = `bitacora` (`entidad = 'proveedor'`) con solo los campos que cambiaron; la nota del cambio de estado va en `valor_nuevo.nota`
- **Rationale**: Bitácora única (constitución IV)

## R4. La lista para compras usa `GET /proveedores?estado=activo`; la 006 vuelve a validar en el …

- **Decision**: La lista para compras usa `GET /proveedores?estado=activo`; la 006 vuelve a validar en el servidor
- **Rationale**: HU-23 esc. 2 / FR-006

## R5. Nota de estado obligatoria 5–200 caracteres, mensaje «El cambio de estado necesita una not…

- **Decision**: Nota de estado obligatoria 5–200 caracteres, mensaje «El cambio de estado necesita una nota que lo justifique»
- **Rationale**: RN-07

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Sin carga binaria de archivos (FR-002) | Decisión del equipo: solo JSON | multer fuera de la lista de dependencias |
| Reporte solo JSON (FR-007) | Ídem | — |
