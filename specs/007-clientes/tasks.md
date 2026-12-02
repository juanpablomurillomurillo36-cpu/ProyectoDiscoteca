---
description: "Tareas de implementación — 007 Clientes y categorías de clientes"
---

# Tasks: Clientes y categorías de clientes

- [X] T001 Schema: fechas y UNIQUE en `categoria_cliente`; columnas nuevas, `email` e `id_usuario` UNIQUE en `clientes`; tabla `codigos_qr`; `CAMBIOS.md`
- [X] T002 [P] Seed: permisos `categorias_clientes.*`, `clientes.*`, `clientes.perfil` (rol Cliente); 5 categorías, 5 clientes con QR
- [X] T003 [P] Modelos `CategoriaCliente`, `Cliente` (reescritos), `CodigoQR`; eliminar stubs `clientesService.js`, `categoriasClientesService.js`
- [X] T004 `qr.service.js` (RN-16) y `categoriaCliente.service.js`
- [X] T005 [US1-US4] Pruebas HU-38..41 + CRUD de categorías y DELETE lógico
- [X] T006 [US5] Pruebas HU-42 (QR, menor de edad, cumple 18 hoy, duplicados, autorización) + `ClienteService.crear`
- [X] T007 [US6] Pruebas HU-43 + `listar`, `obtenerDetalle`
- [X] T008 [US7-US8] Pruebas HU-44, HU-45 + `actualizar`, `cambiarEstado`, `verificarActivo`
- [X] T009 [US9] Pruebas HU-46 + `reporte`
- [X] T010 [US10] Pruebas HU-47 (cuenta, bienvenida, promociones, vinculación, 409) + `registrarEnLinea` y `POST /auth/registro`
- [X] T011 [US11] Pruebas HU-48 + `miPerfil`, `actualizarMiPerfil`, `miQr`
- [ ] T012 Pantallas del frontend con aviso de privacidad (diferido)
