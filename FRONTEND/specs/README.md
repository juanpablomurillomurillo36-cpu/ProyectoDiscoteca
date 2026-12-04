# Specs de interfaz (frontend)

Una spec de interfaz por módulo, paralela a la del backend (`/specs/NNN-modulo`). Cada carpeta tiene `spec.md` (pantallas, historias cubiertas, estados y errores), `plan.md` (estructura, componentes, endpoints y verificación de la constitución) y `tasks.md` (tareas completadas).

Las reglas de negocio y los contratos de la API **no** se repiten: viven en la spec del backend que cada carpeta enlaza.

| Spec | Módulo | Pantallas | Historias del backend |
|---|---|---|---|
| [`000-fundamentos-frontend`](000-fundamentos-frontend/spec.md) | Estructura, sesión, errores, estados y vitrinas | — | — |
| [`001-roles-permisos`](001-roles-permisos/spec.md) | Roles y permisos | 3 | 9 |
| [`002-gestion-usuarios`](002-gestion-usuarios/spec.md) | Gestión de usuarios | 3 | 5 |
| [`003-gestion-acceso`](003-gestion-acceso/spec.md) | Gestión de acceso | 7 | 5 |
| [`004-proveedores`](004-proveedores/spec.md) | Proveedores | 3 | 5 |
| [`005-productos-existencias`](005-productos-existencias/spec.md) | Productos y existencias | 4 | 8 |
| [`006-compras`](006-compras/spec.md) | Compras | 4 | 5 |
| [`007-clientes`](007-clientes/spec.md) | Clientes y categorías de clientes | 6 | 11 |
| [`008-clientes-vip`](008-clientes-vip/spec.md) | Clientes VIP | 4 | 6 |
| [`009-control-entradas`](009-control-entradas/spec.md) | Control de entradas | 5 | 7 |
| [`010-servicios`](010-servicios/spec.md) | Servicios | 2 | 5 |
| [`011-empleados`](011-empleados/spec.md) | Empleados y categorías de empleados | 4 | 9 |
| [`012-agenda-empleados`](012-agenda-empleados/spec.md) | Agenda de empleados | 2 | 5 |
| [`013-reservas`](013-reservas/spec.md) | Reservas | 6 | 8 |
| [`014-eventos`](014-eventos/spec.md) | Eventos y fichas técnicas | 8 | 10 |
| [`015-agenda-eventos`](015-agenda-eventos/spec.md) | Agenda de eventos | 5 | 12 |
| [`016-pedidos`](016-pedidos/spec.md) | Pedidos | 5 | 9 |
| [`017-ventas`](017-ventas/spec.md) | Ventas | 5 | 6 |
| [`018-notificaciones`](018-notificaciones/spec.md) | Notificaciones | 9 | 8 |
| [`019-programa-puntos`](019-programa-puntos/spec.md) | Programa de puntos | 5 | 7 |
| [`020-desempeno`](020-desempeno/spec.md) | Medición y desempeño | 1 | 6 |
| [`021-integracion-telegram`](021-integracion-telegram/spec.md) | Integración con la API externa de Telegram | 4 | 3 |
| [`022-administracion-telegram`](022-administracion-telegram/spec.md) | Administración del bot de Telegram desde la aplicación | 1 | 6 |

Algunas pantallas aparecen en más de una spec porque cubren historias de varios módulos (p. ej. «Mi perfil» cubre clientes, control de entradas y Telegram).

## Flujo usado

1. Leer la spec del backend del módulo.
2. Escribir la spec de interfaz (pantallas, estados, errores).
3. Plan con *Constitution Check* (Principio V y anexo de frontend).
4. Tareas → implementación → revisión automática y lista de pruebas (`docs/pruebas-interfaz.md`).

## Orden de commits (gitflow)

Igual que el backend: `main` (entregas), `develop` (integración) y una rama por spec desde `develop`, con PR revisado por otro integrante.

1. `feature/000-fundamentos-frontend`: estructura Atomic Design, `api.js`, sesión, plantillas, átomos, moléculas, organismos, `.env.example`, constitución v2.2.0.
2. `feature/001-roles-permisos` … `feature/022-administracion-telegram`: en orden numérico, cada rama con sus pantallas, su servicio y su spec de interfaz (`specs/NNN-modulo`).
3. `feature/portal-cliente`: pantallas de `src/pages/cliente/` (cubren historias de 007, 013, 014, 016, 018 y 019).
4. `docs/pruebas-interfaz`: vitrinas, `docs/` (pruebas, escenarios de error, capturas), `README.md` y `CAMBIOS.md`.
5. `release/x.y.0` desde `develop` → PR a `main` → etiqueta → PR de regreso a `develop`.

Mensajes con Conventional Commits y trazabilidad, por ejemplo `feat(004-proveedores): listado y detalle de proveedores [HU-20..HU-24]`.
