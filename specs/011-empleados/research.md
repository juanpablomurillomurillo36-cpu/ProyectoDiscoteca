# Research: Empleados y categorías de empleados

Fase 0 de `/speckit.plan` para `specs/011-empleados`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. `categoria_empleado.nombre` pasa de ENUM a VARCHAR(50) UNIQUE (se conservan los 4 valores)

- **Decision**: `categoria_empleado.nombre` pasa de ENUM a VARCHAR(50) UNIQUE (se conservan los 4 valores)
- **Rationale**: HU-67 registra nombres nuevos como «Bartender»; el ENUM lo impedía

## R2. Se agregan a `empleados`: `tipo_documento`, `fecha_nacimiento`, `direccion`, `fecha_ingres…

- **Decision**: Se agregan a `empleados`: `tipo_documento`, `fecha_nacimiento`, `direccion`, `fecha_ingreso`, `id_usuario` (UNIQUE), `acepta_datos`, fechas
- **Rationale**: FR-005, FR-006, RNF-PRI-01

## R3. `usuarioService.crear` se divide en `prepararCreacion` (validación, 422/409, hash) e `inse…

- **Decision**: `usuarioService.crear` se divide en `prepararCreacion` (validación, 422/409, hash) e `insertar(conexion)`; el alta de empleado usa ambos para que empleado y usuario sean atómicos; errores del usuario se informan como `usuario.<campo>`
- **Rationale**: Constitución IV

## R4. Para crear usuario el empleado necesita correo (el usuario hereda nombres, correo y teléfo…

- **Decision**: Para crear usuario el empleado necesita correo (el usuario hereda nombres, correo y teléfono)
- **Rationale**: FR-006

## R5. Inactivar: el usuario vinculado queda inactivo (salvo que sea el único Administrador, 409)…

- **Decision**: Inactivar: el usuario vinculado queda inactivo (salvo que sea el único Administrador, 409); la respuesta trae `turnosAfectados` y un aviso; con `cancelarTurnos: true` esos turnos quedan cancelados
- **Rationale**: FR-009 y caso límite

## R6. `PUT /categorias-empleados/:id` admite también `estado`

- **Decision**: `PUT /categorias-empleados/:id` admite también `estado`
- **Rationale**: FR-003

## R7. El modelo `Empleado` encapsula sus campos editables en un objeto privado con `obtener`/`as…

- **Decision**: El modelo `Empleado` encapsula sus campos editables en un objeto privado con `obtener`/`asignar` (lista blanca)
- **Rationale**: Muchos campos; evita setters repetitivos

## R8. Fecha de ingreso no futura

- **Decision**: Fecha de ingreso no futura
- **Rationale**: Validación razonable de HU-71

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-010) | Decisión del equipo | — |
