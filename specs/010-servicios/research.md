# Research: Servicios

Fase 0 de `/speckit.plan` para `specs/010-servicios`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se agregan `categoria`, `imagen_url`, fechas y UNIQUE `nombre`; `descripcion` pasa a VARCH…

- **Decision**: Se agregan `categoria`, `imagen_url`, fechas y UNIQUE `nombre`; `descripcion` pasa a VARCHAR(500)
- **Rationale**: FR-001

## R2. Imagen como URL (JPG, PNG o WEBP por extensión); `imagenTamanoBytes` opcional valida ≤ 2 M…

- **Decision**: Imagen como URL (JPG, PNG o WEBP por extensión); `imagenTamanoBytes` opcional valida ≤ 2 MB; la API expone `imagenes: [url]`
- **Rationale**: Decisión «solo JSON»

## R3. `PUT` y `PATCH /servicios/:id` hacen edición parcial

- **Decision**: `PUT` y `PATCH /servicios/:id` hacen edición parcial
- **Rationale**: HU-64

## R4. Las reservas guardan `precio_unitario` en `detalle_reserva`: cambiar el precio no altera r…

- **Decision**: Las reservas guardan `precio_unitario` en `detalle_reserva`: cambiar el precio no altera reservas existentes
- **Rationale**: Caso límite

## R5. Reporte: solicitudes en reservas (`detalle_reserva`, no canceladas) y en eventos (`ficha_s…

- **Decision**: Reporte: solicitudes en reservas (`detalle_reserva`, no canceladas) y en eventos (`ficha_servicio`, eventos no cancelados); ingresos = subtotales de reservas + cantidad × precio en eventos; `ventas` = 0 porque la venta (017) solo registra productos
- **Rationale**: FR-005

## R6. La búsqueda `q` cubre nombre y categoría («alquiler espacio» ≈ `alquiler_espacio`)

- **Decision**: La búsqueda `q` cubre nombre y categoría («alquiler espacio» ≈ `alquiler_espacio`)
- **Rationale**: HU-63

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Imágenes por URL y reporte JSON | Decisión «solo JSON» | — |
