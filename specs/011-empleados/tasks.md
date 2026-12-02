---
description: "Tareas de implementación — 011 Empleados y categorías de empleados"
---

# Tasks: Empleados

- [X] T001 Schema: `categoria_empleado.nombre` VARCHAR(50) UNIQUE + fechas; columnas nuevas en `empleados`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `categorias_empleados.*`, `empleados.*`; 5 categorías y 5 empleados
- [X] T003 [P] Modelos `CategoriaEmpleado`, `Empleado` (reescritos); eliminar stubs `empleadosService.js`, `categoriasEmpleadosService.js`
- [X] T004 Refactor `usuarioService.crear` → `prepararCreacion` + `insertar(conexion)` (002 sigue en verde)
- [X] T005 [US1-US4] Pruebas HU-67..70 + CRUD de categorías
- [X] T006 [US5] Pruebas HU-71 (registro, duplicado, edad, fecha inválida, usuario vinculado y atomicidad) + `crear`
- [X] T007 [US6] Pruebas HU-72 + `listar`
- [X] T008 [US7] Pruebas HU-73 + `actualizar`
- [X] T009 [US8] Pruebas HU-74 (turnos afectados, usuario inactivo, cancelar turnos) + `cambiarEstado`, `verificarActivo`
- [X] T010 [US9] Pruebas HU-75 + `reporte`
- [ ] T011 Pantallas del frontend (diferido)
