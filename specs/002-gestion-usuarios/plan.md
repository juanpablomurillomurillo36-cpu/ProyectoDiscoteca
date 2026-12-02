# Implementation Plan: Gestión de usuarios

**Branch**: `002-gestion-usuarios` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

API REST de cuentas de usuario (HU-10 a HU-14): registro con nombre de usuario y correo únicos y contraseña según la política (bcrypt), consulta paginada, actualización sin tocar el nombre de usuario, cambio de estado individual y masivo protegiendo al único Administrador activo, historial de cambios y reporte por rol y estado (JSON).

Reutiliza la base de la 001 (autenticación, permisos, bitácora, sobre de respuesta) y agrega utilidades compartidas para las specs siguientes: validadores de correo, número, fecha, hora y contraseña en `ColectorErrores`, `utils/consulta.js` (`FiltroSQL`, `listarPaginado`, `patronLike`), `respuesta.listado` y el router común `/api/v1/reportes`.

## Technical Context

Igual que la 001: Node.js 20+, Express 5, mysql2 sin ORM, bcryptjs (costo 10), Jest + Supertest sobre `DB_NAME_TEST`. 8 endpoints y 1 tabla existente con 2 columnas nuevas.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I. Spec manda | Endpoints, mensajes y pruebas referencian HU-10..14, FR-001..006, RN-05 | ✅ |
| II. POO en capas | `models/Usuario.js` (#privados, `desdeFila/desdeJSON/aFilaBaseDatos/toJSON`), `usuario.service.js`, `usuario.controller.js`, `usuario.routes.js` | ✅ |
| III. Seguridad | bcrypt costo 10; la contraseña nunca sale en respuestas ni en la bitácora; denegación por defecto con `exigirPermiso` | ✅ |
| IV. Integridad | Mínimo cambio: `usuarios.nombre_usuario` y `usuarios.fecha_actualizacion` (ver `CAMBIOS.md`); transacciones con bitácora; `FOR UPDATE` sobre los administradores activos | ✅ |
| V. Frontend | Diferido (decisión del equipo: solo backend) | ⚠️ diferido |
| VI. Pruebas | `tests/usuarios.test.js`: un `describe` por HU con éxito y error; RN-05 y FR-005 con caso de rechazo | ✅ |
| VII. Simplicidad | Sin dependencias nuevas | ✅ |

## Decisiones (research)

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan `primer_nombre`, `segundo_nombre`, `primer_apellido`, `segundo_apellido` y `email`; la API expone `nombreCompleto` calculado y `correo` | Mínimo cambio: la spec pide `nombre_completo` y `correo`, que ya existen con otro nombre |
| D2 | `HistorialUsuario` = bitácora transversal con `entidad = 'usuario'`, expuesta en `GET /usuarios/:id/historial` | Constitución IV (bitácora única); evita una tabla duplicada |
| D3 | El cambio masivo (`PATCH /usuarios/estado`) procesa cada usuario en su propia transacción y devuelve `{ id, ok, mensaje }` por usuario | HU-13 esc. 2 «veo el resultado por usuario»: un fallo no deshace los demás |
| D4 | El propio usuario se excluye del cambio masivo con el mensaje «No puede cambiar su propio estado en un cambio masivo» | Caso límite de la spec |
| D5 | FR-005 también impide **cambiar de rol** al único Administrador activo | Quitarle el rol tiene el mismo efecto que inactivarlo (quedarse sin Administrador) |
| D6 | Enviar `nombreUsuario` en `PUT` → 422 «El nombre de usuario no se puede modificar» | HU-12 esc. 2 |
| D7 | El reporte (HU-14) se entrega en JSON; `?formato` distinto de `json` → 422 | Decisión del equipo: exportaciones PDF/CSV en el frontend |
| D8 | El correo se guarda en minúsculas; la colación `_ci` hace que los `UNIQUE` no distingan mayúsculas | RN-05 |
| D9 | Permisos nuevos `usuarios.cambiar_estado` y `usuarios.reporte` | Denegación por defecto por acción |

## Project Structure

```
BACKEND/src/models/Usuario.js                (reescrito al estilo POO)
BACKEND/src/services/usuario.service.js      (reemplaza el stub usuariosService.js)
BACKEND/src/controllers/usuario.controller.js
BACKEND/src/routes/usuario.routes.js, reporte.routes.js
BACKEND/src/utils/consulta.js                (nuevo, compartido)
BACKEND/tests/usuarios.test.js
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Frontend diferido | El equipo construye la API primero | — |
| Reporte solo JSON (FR-006 pide PDF/CSV) | Decisión del equipo: sin dependencias de generación de archivos | pdfkit/exceljs fuera de la lista permitida |
