# Implementation Plan: Empleados y categorías de empleados

**Branch**: `011-empleados` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Categorías de empleado (HU-67 a HU-70) y empleados (HU-71 a HU-75): registro con mayoría de edad, documento único y autorización de datos; creación opcional del usuario vinculado en la misma transacción (FR-006); consulta, edición con historial, inactivación que también inactiva el usuario y lista (o cancela) los turnos futuros, y reporte. `empleadoService.verificarActivo()` sirve a la agenda (012, RN-18).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-67..75, FR-001..010, RN-18 | ✅ |
| II | `CategoriaEmpleado`, `Empleado` (reescritos), `empleado.service`, `empleado.controller`, `empleado.routes` (dos routers) | ✅ |
| III | Permisos `categorias_empleados.*` y `empleados.*` solo Administrador; sin información salarial | ✅ |
| IV | Empleado + usuario + bitácora en una transacción (`usuarioService.prepararCreacion` / `insertar`); historial en bitácora (SC-001) | ✅ |
| V | Aviso de privacidad y botón «Cancelar» (HU-69 esc. 2) son del frontend | ⚠️ |
| VI | `tests/empleados.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | `categoria_empleado.nombre` pasa de ENUM a VARCHAR(50) UNIQUE (se conservan los 4 valores) | HU-67 registra nombres nuevos como «Bartender»; el ENUM lo impedía |
| D2 | Se agregan a `empleados`: `tipo_documento`, `fecha_nacimiento`, `direccion`, `fecha_ingreso`, `id_usuario` (UNIQUE), `acepta_datos`, fechas | FR-005, FR-006, RNF-PRI-01 |
| D3 | `usuarioService.crear` se divide en `prepararCreacion` (validación, 422/409, hash) e `insertar(conexion)`; el alta de empleado usa ambos para que empleado y usuario sean atómicos; errores del usuario se informan como `usuario.<campo>` | Constitución IV |
| D4 | Para crear usuario el empleado necesita correo (el usuario hereda nombres, correo y teléfono) | FR-006 |
| D5 | Inactivar: el usuario vinculado queda inactivo (salvo que sea el único Administrador, 409); la respuesta trae `turnosAfectados` y un aviso; con `cancelarTurnos: true` esos turnos quedan cancelados | FR-009 y caso límite |
| D6 | `PUT /categorias-empleados/:id` admite también `estado` | FR-003 |
| D7 | El modelo `Empleado` encapsula sus campos editables en un objeto privado con `obtener`/`asignar` (lista blanca) | Muchos campos; evita setters repetitivos |
| D8 | Fecha de ingreso no futura | Validación razonable de HU-71 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-010) | Decisión del equipo | — |
