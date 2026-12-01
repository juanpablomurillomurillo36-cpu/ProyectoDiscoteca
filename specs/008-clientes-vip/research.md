# Research: Clientes VIP

Fase 0 de `/speckit.plan` para `specs/008-clientes-vip`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. TBD-05: niveles configurables; semilla Plata, Oro, Platino, Diamante (+ Fundador inactivo)…

- **Decision**: TBD-05: niveles configurables; semilla Plata, Oro, Platino, Diamante (+ Fundador inactivo); asignación manual
- **Rationale**: Decisión del equipo

## R2. `clientes.es_vip` se conserva como bandera derivada (1 si la condición está activa)

- **Decision**: `clientes.es_vip` se conserva como bandera derivada (1 si la condición está activa)
- **Rationale**: Mínimo cambio; 007 ya la expone y filtra

## R3. `POST /clientes-vip` acepta `idCliente` o un objeto `cliente` que se registra con `cliente…

- **Decision**: `POST /clientes-vip` acepta `idCliente` o un objeto `cliente` que se registra con `clienteService.crear` (mismas validaciones)
- **Rationale**: FR-002

## R4. Un cliente tiene una sola condición (UNIQUE `id_cliente`): si ya existe, aunque esté inact…

- **Decision**: Un cliente tiene una sola condición (UNIQUE `id_cliente`): si ya existe, aunque esté inactiva, → 409; se reactiva por `PATCH …/estado`
- **Rationale**: RN-14 / HU-49 esc. 3

## R5. Vencimiento: `expirarVencidas()` se ejecuta antes de listar, ver detalle o reportar y cada…

- **Decision**: Vencimiento: `expirarVencidas()` se ejecuta antes de listar, ver detalle o reportar y cada hora desde `index.js`; `beneficiosDe` además ignora condiciones vencidas
- **Rationale**: Caso límite sin depender de un cron externo

## R6. Reactivar exige cliente y nivel activos

- **Decision**: Reactivar exige cliente y nivel activos
- **Rationale**: RN-14

## R7. Interacciones del detalle: últimos 10 ingresos, reservas y ventas del cliente

- **Decision**: Interacciones del detalle: últimos 10 ingresos, reservas y ventas del cliente
- **Rationale**: HU-50 esc. 2

## R8. `GET /niveles-vip` lo puede ver quien tenga `clientes_vip.ver` (para elegir nivel)

- **Decision**: `GET /niveles-vip` lo puede ver quien tenga `clientes_vip.ver` (para elegir nivel)
- **Rationale**: Formularios de VIP

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Exportes PDF/CSV/Excel y adjuntos binarios | Decisión «solo JSON» | — |
