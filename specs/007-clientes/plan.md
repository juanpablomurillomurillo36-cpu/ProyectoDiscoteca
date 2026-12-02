# Implementation Plan: Clientes y categorías de clientes

**Branch**: `007-clientes` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Categorías de clientes (HU-38 a HU-41) y clientes (HU-42 a HU-48): registro por el personal con validación de mayoría de edad (RN-02) y autorización de datos (Ley 1581), QR generado al registrar, consulta con detalle (QR, últimos ingresos, saldo de puntos, historial), edición, estados (RN-13), reporte, registro en línea con vinculación a la ficha de la puerta (FR-013) y perfil del cliente con su QR.

Expone a las specs siguientes: `clienteService.verificarActivo(conexion, idCliente)` (RN-13 para 009/013/016/019) y `qrService.generar()` / `activoDe()` (009).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-38..48, FR-001..015, RN-02, RN-12, RN-13 | ✅ |
| II | `CategoriaCliente`, `Cliente` (reescritos), `CodigoQR`; `categoriaCliente.service`, `cliente.service`, `qr.service`; `cliente.controller`; routes `categorias-clientes`, `clientes`, `/auth/registro` | ✅ |
| III | `/auth/registro` público (RNF-SEG-03); `clientes.perfil` solo para el rol Cliente y solo su ficha (RNF-PRI-02); contraseña bcrypt | ✅ |
| IV | Usuario + cliente + QR + bitácora + acceso en una transacción; QR con token opaco | ✅ |
| V | Aviso de privacidad y casillas: frontend diferido (la API exige `aceptaDatos: true` y `aceptaPromociones` por defecto `false`) | ⚠️ |
| VI | `tests/clientes.test.js` (incluye «cumple 18 hoy») | ✅ |
| VII | Sin dependencias nuevas; la imagen del QR la dibuja el frontend con `qr.contenido` | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan `primer_nombre`…`segundo_apellido`, `documento`, `email`, `puntos_acumulados` (→ `saldoPuntos`) y el ENUM `activo/inactivo` de categorías (la spec dice activa/inactiva) | Mínimo cambio |
| D2 | Se agregan `id_usuario` (UNIQUE), `tipo_documento`, `direccion`, `ciudad`, `genero`, `acepta_datos`, `acepta_promociones`, fechas; `email` pasa a UNIQUE | FR-005, FR-012, FR-013 |
| D3 | Tabla `codigos_qr` creada aquí (la 009 agrega regenerar/desactivar) | FR-007 y RN-16 comparten entidad |
| D4 | Registro en línea en `POST /auth/registro`: crea el usuario con rol Cliente, categoría «General», nombre de usuario derivado del correo, registra el acceso `registro`, envía bienvenida y devuelve QR y token de sesión | HU-47 «veo mi código QR» |
| D5 | Si existe ficha con el documento y sin usuario → se vincula; si ya tiene usuario → 409 | FR-013 |
| D6 | El correo es único entre clientes y usuarios; al cambiarlo en una ficha con cuenta se actualiza también el usuario | Login por correo |
| D7 | `DELETE /clientes/:id` y `DELETE /categorias-clientes/:id` = inactivación lógica (204) | Constitución II |
| D8 | Perfil: editables `direccion, telefono, correo, ciudad, genero, aceptaPromociones`; `numeroDocumento`, `tipoDocumento` y `fechaNacimiento` → 422 | FR-014 |
| D9 | Edad con `fechas.edadEn()` en la zona del servidor; quien cumple 18 hoy se admite | Caso límite |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| QR sin imagen PNG/PDF y reporte JSON | Decisión del equipo «solo JSON» | qrcode/pdfkit fuera de la lista |
