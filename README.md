# Ibiza Night Club · Sistema de Gestión Integral para Discoteca

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-435%20pruebas-C21325?logo=jest&logoColor=white)
![Postman](https://img.shields.io/badge/Newman-2099%20aserciones-FF6C37?logo=postman&logoColor=white)
![Telegram](https://img.shields.io/badge/API%20externa-Telegram%20Bot%20API-26A5E4?logo=telegram&logoColor=white)
![Frontend](https://img.shields.io/badge/Frontend-HTML%20%2B%20CSS%20%2B%20JS%20vanilla-E34F26?logo=html5&logoColor=white)
![spec-kit](https://img.shields.io/badge/SDD-GitHub%20spec--kit-181717?logo=github)

Sistema web para administrar una discoteca de Envigado (Antioquia): personal y permisos, inventario y compras, clientes y VIP, control de la puerta con código QR, reservas, eventos, pedidos, ventas, notificaciones por **Telegram**, programa de puntos e indicadores de desempeño. Lo forman una **API REST** (Node.js + Express + MySQL) y una **interfaz web** en HTML, CSS y JavaScript vanilla organizada con Atomic Design.

El proyecto se construyó con **Desarrollo Guiado por Especificaciones (Spec-Driven Development)** usando **GitHub spec-kit**: cada módulo nace como una especificación, se aclara, se planifica, se divide en tareas y solo entonces se programa y se prueba.

| | |
|---|---|
| **Specs implementadas** | 22 (`specs/001` … `specs/022`) |
| **Endpoints REST** | 262 bajo `/api/v1` |
| **Pruebas automáticas** | 435 (Jest + Supertest), una por escenario de aceptación |
| **Pruebas de API** | 549 peticiones y 2 187 aserciones (Postman + Newman), con éxito y error por endpoint |
| **Documentación** | Swagger UI en `/api/v1/docs` (OpenAPI 3.0) |
| **Interfaz web** | 90 pantallas (panel, portal del cliente, acceso y sitio público), adaptadas de 320 a 1920 px |
| **API externa** | Telegram Bot API (bot `@IbizaNightClubBot`) |

---

## Contenido

1. [Funcionalidades](#funcionalidades)
2. [Tecnologías](#tecnologías)
3. [Estructura del repositorio](#estructura-del-repositorio)
4. [Inicio rápido](#inicio-rápido)
   - [Claves de inicio de sesión](#claves-de-inicio-de-sesión)
   - [Interfaz web](#interfaz-web)
5. [Documentación de la API y pruebas](#documentación-de-la-api-y-pruebas)
6. [Cómo probar todos los endpoints](#cómo-probar-todos-los-endpoints)
   - [Lista completa de endpoints](#lista-completa-de-endpoints)
7. [Cómo se trabajó](#cómo-se-trabajó)
8. [Estado del proyecto](#estado-del-proyecto)
9. [Autores](#autores)

---

## Funcionalidades

| # | Módulo (spec) | Qué permite |
|---|---|---|
| 001 | Roles y permisos | Roles con permisos `modulo.accion` y matriz de asignación |
| 002 | Usuarios | Altas, edición, estados (también por lote) e historial |
| 003 | Acceso | Login con bloqueo por intentos, cierre de sesión con revocación del token, registro de clientes y recuperación de contraseña |
| 004 | Proveedores | Proveedores con documentos y estados (activo, suspendido, inactivo) |
| 005 | Productos y existencias | Catálogo, existencia inicial, ajustes, kardex, límites y alertas de stock |
| 006 | Compras | Compras a proveedores con flujo de estados y entrada a inventario |
| 007 | Clientes | Clientes, categorías, código QR personal y portal «Mi perfil» |
| 008 | Clientes VIP | Niveles con descuentos y multiplicador de puntos; condición VIP |
| 009 | Control de entradas | Ingreso por QR, aforo en tiempo real, salidas y registro rápido en la puerta |
| 010 | Servicios | Servicios contratables (mesas, zona VIP, DJ, decoración…) |
| 011 | Empleados | Empleados, categorías y cuenta de acceso |
| 012 | Agenda de empleados | Turnos sin cruces de horario |
| 013 | Reservas | Espacios, disponibilidad, reservas con consumo mínimo y reservas del cliente |
| 014 | Eventos | Eventos temáticos y fiestas privadas con ficha técnica y temáticas |
| 015 | Agenda de eventos | Actividades, asignación de personal, recordatorios y cartelera pública |
| 016 | Pedidos | Pedidos de mesa y pre-pedidos del cliente ligados a su reserva |
| 017 | Ventas | Ventas de caja, cobro de pedidos, anulación, comprobante y reporte |
| 018 | Notificaciones | Campañas, eventos especiales, cumpleaños, plantillas, listas y bajas **por Telegram**, con correo de respaldo |
| 019 | Programa de puntos | Reglas de acumulación, recompensas, canje y saldo |
| 020 | Medición y desempeño | Top de clientes, servicios, ventas mes a mes, temáticas y comparativos |
| 021 | API externa Telegram | Estado en vivo del bot, caché y errores 502/503/504 |

Cada módulo tiene además su **reporte** (`/api/v1/reportes/...`).

## Tecnologías

| Capa | Herramienta |
|---|---|
| Lenguaje y servidor | Node.js 20+, Express 5 |
| Base de datos | MySQL 8 (`mysql2`, consultas parametrizadas y transacciones) |
| Seguridad | JWT con revocación (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors` |
| Notificaciones | Telegram Bot API (`fetch` nativo) y correo (`nodemailer`) como respaldo |
| Pruebas | Jest + Supertest, Postman + Newman |
| Documentación | OpenAPI 3.0 + Swagger UI (`swagger-ui-express`) |
| Metodología | GitHub spec-kit (Spec-Driven Development) |



## Estructura del repositorio

```
.
├── BACKEND/                API REST (Node.js + Express + MySQL)   → ver BACKEND/README.md
│   ├── index.js            arranque del servidor
│   ├── src/                config, middleware, utils y 58 models / services / controllers / routes (una por tabla)
│   ├── database/           01_schema.sql, 02_datos_prueba.sql, CAMBIOS.md
│   ├── docs/               openapi.json, casos de prueba y colección Postman
│   ├── scripts/            base de datos, Newman, prueba en vivo de Telegram
│   └── tests/              pruebas Jest (un archivo por spec)
├── FRONTEND/               interfaz web (HTML + CSS + JS vanilla, Atomic Design) → ver FRONTEND/README.md
│   ├── assets/             estilos globales (tokens, responsive, animaciones), logo e íconos
│   ├── src/                atoms, molecules, organisms, templates, pages (90 pantallas) y services
│   ├── specs/              specs de interfaz 000–022 (paralelas a specs/)
│   └── docs/               pruebas de interfaz, 10 escenarios de error y capturas
├── specs/                  una carpeta por spec: spec, plan, research, data-model, contracts, quickstart, tasks
├── .specify/               spec-kit: constitución del proyecto, plantillas y scripts
├── .github/skills/         comandos de spec-kit (specify, clarify, plan, tasks, implement, analyze…)
└── SRC/                    insumos: SRS v2.0, historias de usuario y modelo físico original
```

## Inicio rápido

Requisitos: **Node.js 20+** y **MySQL 8** en ejecución.

```bash
git clone https://github.com/juanpablomurillomurillo36-cpu/proyecto_discoteca_repaso.git
cd proyecto_discoteca_repaso/BACKEND
npm install
cp .env.example .env        # en Windows: copy .env.example .env
#   complete DB_USER, DB_PASSWORD, DB_NAME, DB_NAME_TEST y JWT_SECRET
#   (opcional) TELEGRAM_BOT_TOKEN y TELEGRAM_BOT_USERNAME para notificaciones por Telegram
npm run db:reset            # crea la base con su estructura y los datos de prueba
npm run dev                 # http://localhost:3000/api/v1
```

| Para | Abra |
|---|---|
| Comprobar que la API y la base responden | <http://localhost:3000/api/v1/salud> |
| Documentación interactiva | <http://localhost:3000/api/v1/docs> |
| Iniciar sesión | `POST /api/v1/auth/login` con `{ "usuario": "admin", "contrasena": "Discoteca2026*" }` |

### Claves de inicio de sesión

Una cuenta por perfil, creadas por `npm run db:reset`. Sirven igual en la API y en la interfaz web.

| Perfil | Usuario | Correo | Contraseña |
|---|---|---|---|
| Administrador | `admin` | `admin@discoteca.local` | `Discoteca2026*` |
| Supervisor | `supervisor` | `supervisor@discoteca.local` | `Discoteca2026*` |
| Empleado | `empleado` | `empleado@discoteca.local` | `Discoteca2026*` |
| Personal de ingreso | `portero` | `portero@discoteca.local` | `Discoteca2026*` |
| Cliente | `cliente` | `cliente@discoteca.local` | `Discoteca2026*` |

Son cuentas de prueba: cambie las contraseñas antes de usar el sistema con datos reales.

### Interfaz web

Con el backend en marcha, sirva la carpeta `FRONTEND/` en el **puerto 5500** (es el origen que acepta el backend):

```bash
cd FRONTEND
python -m http.server 5500   # o Live Server de VS Code
```

Abra <http://localhost:5500/> y entre con una de las claves de arriba. Cada perfil ve solo los módulos de sus permisos; el cliente entra a su propio portal (perfil con QR de ingreso, reservas, fiestas privadas, pedidos, puntos y notificaciones).

La guía completa (variables de entorno, problemas comunes, arquitectura y seguridad) está en **[BACKEND/README.md](BACKEND/README.md)**, y la del frontend (Atomic Design, reglas del JavaScript, diseño por tamaño de pantalla y pruebas) en **[FRONTEND/README.md](FRONTEND/README.md)**.

## Documentación de la API y pruebas

| Qué | Cómo | Resultado |
|---|---|---|
| Pruebas de cada escenario de las specs | `npm test` | 435 pruebas en 24 archivos: un archivo por spec y una `describe` por historia de usuario |
| Colección Postman con **una carpeta por spec** y casos de **éxito y error** por endpoint | `npm run test:api` (Newman) o importar `BACKEND/docs/postman/` en Postman | 549 peticiones, 2 187 aserciones, 0 fallas. Reporte JUnit en `BACKEND/docs/postman/reporte-newman.xml` |
| Swagger / OpenAPI | `/api/v1/docs` | 262 operaciones agrupadas por spec |
| Prueba en vivo con Telegram | `npm run telegram:probar` | Vinculación, aviso, campaña con foto y baja por botón contra el bot real |

**Probar a mano:** la guía de la sección [Cómo probar todos los endpoints](#cómo-probar-todos-los-endpoints) explica las tres formas y trae la lista de los 262 endpoints. La guía detallada de Postman (importar, obtener los tokens, el orden de las carpetas, los tokens que llegan por correo y la lista de todos los GET) está en [BACKEND/README.md, sección 3.5](BACKEND/README.md#35-ejecutar-a-mano-en-postman).

Todas las respuestas usan el mismo sobre (`{ ok, mensaje, datos, meta }` o `{ ok: false, error: { codigo, mensaje, detalles } }`) y códigos HTTP coherentes: 400, 401, 403, 404, 409, 422 y 500, más 502, 503 y 504 cuando falla la API externa.

La colección Postman y el OpenAPI **se generan desde las rutas reales de Express**: si un endpoint queda sin caso de éxito o de error, la generación falla. Así la documentación no se desactualiza.

---

## Cómo probar todos los endpoints

Hay tres formas de probar la API. Las dos primeras (con Jest y Newman o con curl, y con la colección de Postman) prueban los 262 endpoints de una sola vez. La tercera sirve para revisarlos a mano, uno por uno, con la [lista completa](#lista-completa-de-endpoints) que aparece al final de esta sección.

Antes de cualquiera de las tres, deje la base limpia y la API encendida:

```bash
cd BACKEND
npm run db:reset      # recrea la base con la estructura y los datos de prueba
npm run dev           # API en http://localhost:3000/api/v1
```

Para comprobar que todo responde, abra <http://localhost:3000/api/v1/salud>. Debe responder `200` con `"ok": true`.

### Opción 1 · Automática con Jest y Newman

```bash
npm test              # 435 pruebas Jest (usa la base DB_NAME_TEST)
npm run test:api      # 549 peticiones Postman con Newman: éxito y error de cada endpoint
```

`npm run test:api` hace todo solo: recrea la base de pruebas, levanta la API en un puerto libre, simula Telegram y siembra los tokens que normalmente llegan por correo. El resultado esperado es `549 peticiones, 2187 aserciones, 0 fallas`, y el reporte queda en `BACKEND/docs/postman/reporte-newman.xml`. Para esta opción no hace falta tener `npm run dev` encendido.

### Opción 1b · Automática con curl

```bash
npm run test:curl
```

Hace las mismas 549 peticiones de la colección Postman (el caso de éxito y los de error de los 262 endpoints), pero cada una con el comando `curl` real:

1. Recrea la base de pruebas `DB_NAME_TEST` y siembra los tokens que normalmente llegan por correo.
2. Levanta la API en un puerto libre con Telegram simulado.
3. Hace login con `admin`, `empleado` y `cliente` y usa sus tokens en el resto de las peticiones.
4. Guarda los ids que devuelve cada `POST` (`idRol`, `idCliente`, `idVenta`…) y los usa en las peticiones siguientes.

Al terminar muestra un resumen como este:

```
Peticiones curl: 549 · correctas: 549 · fallas: 0
Endpoints de la API: 262 · con su caso de exito correcto: 262
```

Deja dos archivos en `BACKEND/docs/curl/`:

- `reporte-curl.txt`: el resultado de cada petición, con el código recibido, el esperado y el error si falló.
- `comandos-curl.sh`: cada comando `curl` que se ejecutó, con su URL, token y cuerpo reales, para copiarlo y repetirlo a mano. Los tokens de ese archivo vencen a las 8 horas y apuntan al puerto de esa corrida.

`npm run test:curl:listar` solo escribe `comandos-curl.sh`, sin base de datos ni servidor: sirve para ver todos los comandos con sus `{{variables}}`. En Windows, `curl` ya viene instalado desde Windows 10. Los comandos del `.sh` se pegan en **Git Bash**.

### Opción 2 · Colección completa en Postman

1. En Postman pulse **Import** y elija `BACKEND/docs/postman/discoteca.postman_collection.json` y `BACKEND/docs/postman/local.postman_environment.json`.
2. Arriba a la derecha seleccione el environment **Discoteca local**.
3. Ejecute primero la carpeta **`000 Preparacion (tokens y salud)`**. Sus logins guardan `tokenAdmin`, `tokenEmpleado` y `tokenCliente`, y las demás peticiones los usan sin que tenga que copiarlos.
4. Haga clic derecho sobre la colección → **Run collection** → **Run**, sin cambiar el orden.

Cada petición tiene en su nombre el resultado esperado (`[EXITO 201]`, `[ERROR 404]`…). En la pestaña **Test Results** deben salir todas las aserciones en verde.

### Opción 3 · A mano, endpoint por endpoint

**Paso 1. Obtener el token (login).** Casi todos los endpoints piden un token JWT, que es la «llave» que entrega la API al iniciar sesión. Con la API encendida (`npm run dev`):

1. En Postman cree una petición nueva con el método **POST**.
2. En la URL escriba `http://localhost:3000/api/v1/auth/login`.
3. Vaya a **Body → raw** y, en el menú de la derecha, elija **JSON**.
4. Pegue el cuerpo del rol que necesita:

   | Rol | Cuerpo del login | Úselo en las filas marcadas |
   |---|---|---|
   | Administrador | `{"usuario":"admin","contrasena":"Discoteca2026*"}` | **Admin** y también **Empleado** (el administrador tiene todos los permisos) |
   | Empleado | `{"usuario":"empleado","contrasena":"Discoteca2026*"}` | **Empleado** |
   | Cliente | `{"usuario":"cliente","contrasena":"Discoteca2026*"}` | **Cliente** (rutas `/clientes/me/...`) |

5. Pulse **Send**. La respuesta trae el token dentro de `datos`:

   ```json
   {
     "ok": true,
     "datos": {
       "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
     }
   }
   ```

6. Copie el texto largo de `"token"`, sin las comillas.

**Usar el token en otra petición:**

1. Abra la petición que va a probar, por ejemplo `GET http://localhost:3000/api/v1/roles`.
2. Vaya a la pestaña **Authorization**.
3. En **Auth Type** elija **Bearer Token**.
4. Pegue el token en el campo **Token** y pulse **Send**.

Las filas marcadas *Sin token* se envían con **Auth Type → No Auth**.

**Si algo falla con el token:**

- `401`: falta el token o ya venció (dura 8 horas). Repita el login y pegue el token nuevo.
- `403`: el token es de un rol sin permiso para esa ruta. Use el del rol que indica la columna *Token*.

> **Atajo:** si importó la colección Postman del proyecto (Opción 2), ejecute primero la carpeta **`000 Preparacion (tokens y salud)`**. Guarda solos `tokenAdmin`, `tokenEmpleado` y `tokenCliente`, y las peticiones de la colección ya los usan, sin copiar nada a mano.

**Paso 2. Armar la petición.** Por cada fila de la lista:

- **URL**: `http://localhost:3000/api/v1` + la columna *Ruta*.
- **Método**: el de la columna *Método*.
- **Token**: el del rol de la columna *Token*, pegado como se explica en el paso 1.
- **Cuerpo**: si la fila trae *Cuerpo de ejemplo*, vaya a **Body → raw → JSON** y péguelo.

**Paso 3. Reemplazar los valores variables.** Los ejemplos vienen de la colección Postman, así que algunos traen variables entre llaves dobles. Al probar a mano, reemplácelas así:

| En el ejemplo aparece | Reemplácelo por |
|---|---|
| `:id`, `:idCliente`… en la ruta | El id de un registro que exista. Los datos de prueba empiezan en `1`; si acaba de crear uno, use el `datos.id` que devolvió el `POST` |
| `{{idCliente}}`, `{{idProducto}}`, `{{idProveedor}}`, `{{idEvento}}`… en el cuerpo | Ese mismo id, como número (por ejemplo `1`) |
| `{{sufijo}}`, `{{sufijoLetras}}` | Cualquier texto que no se haya usado antes (por ejemplo `prueba1`). Sirve para no chocar con un nombre repetido (`409`) |
| `{{hoy}}` | La fecha de hoy en formato `AAAA-MM-DD` |
| `{{tokenRecuperacion}}` | El token del enlace que aparece en la consola de `npm run dev` después de `POST /auth/recuperar` (con `SMTP_HOST` vacío, los correos se imprimen ahí) |
| `{{qrToken}}` | El token del código QR que devuelve `POST /clientes/:id/qr` (token Admin) |
| `{{nombre}}` en campañas y plantillas | **No lo cambie**: es un marcador de la plantilla que el servidor reemplaza por el nombre de cada cliente |

**Paso 4. Revisar la respuesta.** El código HTTP debe coincidir con la columna *Éxito*. El cuerpo tiene la forma `{ "ok": true, "mensaje", "datos" }`. Para probar los errores, provoque los códigos de la columna *Errores probados*:

| Código | Cómo provocarlo |
|---|---|
| `400` | Un id que no es número en la ruta (por ejemplo `/roles/abc/permisos`) |
| `401` | Enviar la petición sin token |
| `403` | Usar un token de un rol sin permiso (por ejemplo el de cliente en una ruta de Admin) |
| `404` | Un id que no existe (por ejemplo `999999`) |
| `409` | Crear dos veces el mismo registro (nombre o documento repetido) o hacer un cambio de estado que no está permitido |
| `422` | Enviar el cuerpo sin un campo obligatorio o con un valor inválido |
| `502` / `503` / `504` | Solo en Telegram (specs 018 y 021): el bot no está configurado o Telegram no se alcanza (`503`), Telegram respondió con error (`502`) o no respondió a tiempo (`504`) |

**Orden recomendado.** Siga las specs en orden (`001` → `022`) y, dentro de cada una, primero el `POST` que crea el registro y luego sus `GET`, `PUT`, `PATCH` y `DELETE`. Así siempre tiene un id para usar. Antes de repetir la prueba completa, ejecute de nuevo `npm run db:reset`.

**Alternativa sin Postman: Swagger.** Abra <http://localhost:3000/api/v1/docs>, pulse **Authorize**, pegue el token y use **Try it out** en cualquier endpoint. Cada operación ya trae su cuerpo de ejemplo.

### Lista completa de endpoints

Son 262 endpoints agrupados por spec. Haga clic en cada spec para desplegar sus endpoints. La carpeta de Postman tiene el mismo nombre que la spec, por si prefiere abrir allí la petición ya armada.

- **Token**: con qué rol se hizo el caso de éxito. El rol Admin también tiene acceso a las rutas marcadas *Empleado*.
- **Éxito**: código HTTP esperado si todo sale bien.
- **Errores probados**: códigos de error que la colección comprueba para ese endpoint.

<details>
<summary><b>000 Preparacion (tokens y salud)</b> · 3 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 1 | `GET` | `/` | Sin token | 200 | 404 | — |
| 2 | `POST` | `/auth/login` | Sin token | 200 | 401, 422 | `{"usuario":"admin","contrasena":"Discoteca2026*"}` |
| 3 | `GET` | `/salud` | Sin token | 200 | — | — |

</details>

<details>
<summary><b>001 Roles y permisos</b> · 12 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 4 | `GET` | `/permisos` | Admin | 200 | 401 | — |
| 5 | `POST` | `/permisos` | Admin | 201 | 422 | `{"nombre":"Paquete Postman","descripcion":"Permiso de la coleccion Postman","acciones":[1,2]}` |
| 6 | `GET` | `/permisos/:id` | Admin | 200 | 404 | — |
| 7 | `PATCH` | `/permisos/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 8 | `GET` | `/permisos/modulos` | Admin | 200 | 403 | — |
| 9 | `GET` | `/roles` | Admin | 200 | 401 | — |
| 10 | `POST` | `/roles` | Admin | 201 | 409 | `{"nombre":"Mesero {{sufijo}}","descripcion":"Atiende las mesas","permisos":[1]}` |
| 11 | `GET` | `/roles/:id` | Admin | 200 | 404 | — |
| 12 | `PUT` | `/roles/:id` | Admin | 200 | 404 | `{"descripcion":"Atiende mesas y cobra"}` |
| 13 | `PATCH` | `/roles/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 14 | `GET` | `/roles/:id/permisos` | Admin | 200 | 400 | — |
| 15 | `PUT` | `/roles/:id/permisos` | Admin | 200 | 422 | `{"permisos":[1,2]}` |

</details>

<details>
<summary><b>002 Gestion de usuarios</b> · 8 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 16 | `GET` | `/reportes/usuarios` | Admin | 200 | 422 | — |
| 17 | `GET` | `/usuarios` | Admin | 200 | 403 | — |
| 18 | `POST` | `/usuarios` | Admin | 201 | 422 | `{"nombreUsuario":"postman.{{sufijo}}","primerNombre":"Mateo","primerApellido":"Gil","correo":"postman.{{sufijo}}@discoteca.local","contrasena":"Discoteca2026*","idRol":2}` |
| 19 | `GET` | `/usuarios/:id` | Admin | 200 | 404 | — |
| 20 | `PUT` | `/usuarios/:id` | Admin | 200 | 409 | `{"primerNombre":"Mateo Andres"}` |
| 21 | `PATCH` | `/usuarios/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 22 | `GET` | `/usuarios/:id/historial` | Admin | 200 | 404 | — |
| 23 | `PATCH` | `/usuarios/estado` | Admin | 200 | 422 | `{ "ids": [ {{idUsuario}} ], "estado": "activo" }` |

</details>

<details>
<summary><b>003 Gestion de acceso</b> · 6 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 24 | `GET` | `/auth/accesos` | Admin | 200 | 403 | — |
| 25 | `POST` | `/auth/logout` | tokenSalida | 200 | 401 | — |
| 26 | `POST` | `/auth/recuperar` | Sin token | 200 | 422 | `{"usuario":"portero@discoteca.local"}` |
| 27 | `POST` | `/auth/registro` | Sin token | 201 | 422 | `{"primerNombre":"Tomas","primerApellido":"Velez","numeroDocumento":"10{{sufijo}}1","fechaNacimiento":"2000-07-07","correo":"tomas.{{sufijo}}@correo.local","telefono":"3014445566","contrasena":"Fiesta2026*","aceptaDatos":true}` |
| 28 | `POST` | `/auth/restablecer` | Sin token | 200 | 422 | `{"token":"{{tokenRecuperacion}}","contrasena":"NuevaClave2026!","confirmacion":"NuevaClave2026!"}` |
| 29 | `GET` | `/auth/sesion` | Admin | 200 | 401 | — |

</details>

<details>
<summary><b>004 Proveedores</b> · 7 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 30 | `GET` | `/proveedores` | Empleado | 200 | 403 | — |
| 31 | `POST` | `/proveedores` | Empleado | 201 | 422 | `{"tipoDocumento":"NIT","numeroDocumento":"9019{{sufijo}}-1","razonSocial":"Cristaleria {{sufijo}} SAS","direccion":"Cl 38 Sur # 40-12, Envigado","nombreContacto":"Lucia Mora","telefono":"3105551234","correo":"ventas{{sufijo}}@cristaleria.local","tipoProducto":"cristaleria"}` |
| 32 | `GET` | `/proveedores/:id` | Admin | 200 | 404 | — |
| 33 | `PUT` | `/proveedores/:id` | Admin | 200 | 422 | `{"telefono":"3209998877"}` |
| 34 | `POST` | `/proveedores/:id/documentos` | Admin | 201 | 422 | `{"tipo":"contrato","url":"https://archivos.discoteca.local/c.pdf","nombreArchivo":"c.pdf","tamanoBytes":2048}` |
| 35 | `PATCH` | `/proveedores/:id/estado` | Admin | 200 | 422 | `{"estado":"suspendido","nota":"Entregas incompletas"}` |
| 36 | `GET` | `/reportes/proveedores` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>005 Productos y existencias</b> · 14 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 37 | `GET` | `/configuracion/alertas-stock` | Admin | 200 | 403 | — |
| 38 | `PUT` | `/configuracion/alertas-stock` | Admin | 200 | 422 | `{"correos":["admin@discoteca.local"],"frecuencia":"diaria"}` |
| 39 | `POST` | `/configuracion/alertas-stock/enviar-resumen` | Admin | 200 | 403 | — |
| 40 | `GET` | `/productos` | Empleado | 200 | 422 | — |
| 41 | `POST` | `/productos` | Admin | 201 | 422 | `{"codigo":"PM-{{sufijo}}","nombre":"Gin Postman {{sufijo}}","tipo":"licor","contieneAlcohol":true,"precioVenta":50000,"stockMinimo":2,"stockMaximo":200}` |
| 42 | `GET` | `/productos/:id` | Admin | 200 | 404 | — |
| 43 | `PUT` | `/productos/:id` | Admin | 200 | 422 | `{"precioVenta":55000}` |
| 44 | `POST` | `/productos/:id/ajustes` | Admin | 201 | 422 | `{"tipo":"entrada","cantidad":5,"motivo":"Conteo"}` |
| 45 | `PATCH` | `/productos/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 46 | `POST` | `/productos/:id/existencia-inicial` | Admin | 201 | 409 | `{"cantidad":100,"fecha":"{{hoy}}"}` |
| 47 | `PATCH` | `/productos/:id/limites` | Admin | 200 | 422 | `{"stockMinimo":3,"stockMaximo":300}` |
| 48 | `GET` | `/productos/:id/movimientos` | Admin | 200 | 404 | — |
| 49 | `GET` | `/productos/alertas` | Empleado | 200 | 401 | — |
| 50 | `GET` | `/reportes/inventario` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>006 Compras</b> · 8 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 51 | `GET` | `/compras` | Empleado | 200 | 422 | — |
| 52 | `POST` | `/compras` | Empleado | 201 | 409 | `{ "fechaCompra": "{{hoy}}", "idProveedor": {{idProveedor}}, "descripcion": "Pedido semanal de licores", "productos": [ { "idProducto": {{idProducto}}, "cantidad": 12, "costoUnitario": 30000 } ] }` |
| 53 | `GET` | `/compras/:id` | Admin | 200 | 404 | — |
| 54 | `PUT` | `/compras/:id` | Admin | 200 | 404 | `{"descripcion":"Pedido semanal (ajustado)"}` |
| 55 | `POST` | `/compras/:id/adjuntos` | Admin | 201 | 422 | `{"url":"https://archivos.discoteca.local/compras/f.pdf","nombreArchivo":"f.pdf","tamanoBytes":180000}` |
| 56 | `GET` | `/compras/:id/detalles` | Admin | 200 | 404 | — |
| 57 | `PATCH` | `/compras/:id/estado` | Admin | 200 | 409 | `{"estado":"aprobada","comentario":"Aprobada por el administrador"}` |
| 58 | `GET` | `/reportes/compras` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>007 Clientes</b> · 17 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 59 | `GET` | `/categorias-clientes` | Empleado | 200 | 403 | — |
| 60 | `POST` | `/categorias-clientes` | Admin | 201 | 409 | `{"nombre":"Corporativo {{sufijo}}","descripcion":"Empresas aliadas"}` |
| 61 | `GET` | `/categorias-clientes/:id` | Admin | 200 | 404 | — |
| 62 | `PUT` | `/categorias-clientes/:id` | Admin | 200 | 409 | `{"descripcion":"Empresas con convenio"}` |
| 63 | `DELETE` | `/categorias-clientes/:id` | Admin | 204 | 404 | — |
| 64 | `PATCH` | `/categorias-clientes/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 65 | `GET` | `/clientes` | Empleado | 200 | 403 | — |
| 66 | `POST` | `/clientes` | Empleado | 201 | 422 | `{ "primerNombre": "Juliana", "primerApellido": "Correa", "tipoDocumento": "CC", "numeroDocumento": "20{{sufijo}}1", "fechaNacimiento": "1996-03-10", "telefono": "3108887766", "correo": "juliana.{{sufijo}}@correo.local", "ciudad": "Envigado", "idCategoria": {{idCategoriaCliente}}, "aceptaDatos": true, "aceptaPromociones": true }` |
| 67 | `GET` | `/clientes/:id` | Admin | 200 | 404 | — |
| 68 | `PUT` | `/clientes/:id` | Admin | 200 | 422 | `{"telefono":"3112223344"}` |
| 69 | `DELETE` | `/clientes/:id` | Admin | 204 | 409 | — |
| 70 | `PATCH` | `/clientes/:id/estado` | Admin | 200 | 422 | `{"estado":"activo"}` |
| 71 | `POST` | `/clientes/:id/qr` | Empleado | 201 | 404 | — |
| 72 | `GET` | `/clientes/me` | Cliente | 200 | 403 | — |
| 73 | `PUT` | `/clientes/me` | Cliente | 200 | 422 | `{"direccion":"Cra 48 # 30 Sur-5"}` |
| 74 | `GET` | `/clientes/me/qr` | Cliente | 200 | 401 | — |
| 75 | `GET` | `/reportes/clientes` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>008 Clientes VIP</b> · 12 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 76 | `GET` | `/clientes-vip` | Empleado | 200 | 403 | — |
| 77 | `POST` | `/clientes-vip` | Empleado | 201 | 409 | `{ "idCliente": {{idCliente}}, "idNivel": 2, "fechaInicio": "{{hoy}}", "observaciones": "Cliente frecuente" }` |
| 78 | `GET` | `/clientes-vip/:id` | Admin | 200 | 404 | — |
| 79 | `PUT` | `/clientes-vip/:id` | Admin | 200 | 422 | `{"observaciones":"Prefiere la terraza"}` |
| 80 | `POST` | `/clientes-vip/:id/adjuntos` | Admin | 201 | 422 | `{"url":"https://archivos.discoteca.local/vip/carta.pdf","nombreArchivo":"carta.pdf","tamanoBytes":2000}` |
| 81 | `PATCH` | `/clientes-vip/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo","motivo":"Solicitud del cliente"}` |
| 82 | `GET` | `/niveles-vip` | Empleado | 200 | 401 | — |
| 83 | `POST` | `/niveles-vip` | Admin | 201 | 403 | `{"nombre":"Esmeralda {{sufijo}}","descuentoReservas":10,"descuentoConsumo":5,"multiplicadorPuntos":1.5,"accesoPrioritario":true,"beneficios":"Coctel de cortesia"}` |
| 84 | `GET` | `/niveles-vip/:id` | Admin | 200 | 404 | — |
| 85 | `PUT` | `/niveles-vip/:id` | Admin | 200 | 422 | `{"descuentoConsumo":6}` |
| 86 | `PATCH` | `/niveles-vip/:id/estado` | Admin | 200 | 409 | `{"estado":"inactivo"}` |
| 87 | `GET` | `/reportes/clientes-vip` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>009 Control de entradas</b> · 12 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 88 | `GET` | `/configuracion/aforo` | Admin | 200 | 403 | — |
| 89 | `PUT` | `/configuracion/aforo` | Admin | 200 | 422 | `{"aforoMaximo":300,"umbralAlerta":90}` |
| 90 | `GET` | `/ingresos` | Empleado | 200 | 403 | — |
| 91 | `POST` | `/ingresos` | Empleado | 201 | 409 | `{"token":"{{qrToken}}","puerta":"Principal"}` |
| 92 | `GET` | `/ingresos/intentos-fallidos` | Empleado | 200 | 403 | — |
| 93 | `GET` | `/ingresos/ocupacion` | Empleado | 200 | 401 | — |
| 94 | `POST` | `/ingresos/registro-rapido` | Empleado | 201 | 422 | `{"primerNombre":"Sebastian","primerApellido":"Ruiz","numeroDocumento":"40{{sufijo}}1","fechaNacimiento":"2001-02-02","aceptaDatos":true}` |
| 95 | `POST` | `/ingresos/salidas` | Empleado | 201 | 409 | `{ "idCliente": {{idCliente}} }` |
| 96 | `GET` | `/qr` | Empleado | 200 | 403 | — |
| 97 | `PATCH` | `/qr/:id/estado` | Empleado | 200 | 409 | `{"estado":"inactivo"}` |
| 98 | `GET` | `/qr/:token/cliente` | Empleado | 200 | 404 | — |
| 99 | `GET` | `/reportes/ingresos` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>010 Servicios</b> · 7 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 100 | `GET` | `/reportes/servicios` | Admin | 200 | 422 | — |
| 101 | `GET` | `/servicios` | Empleado | 200 | 401 | — |
| 102 | `POST` | `/servicios` | Empleado | 201 | 422 | `{"nombre":"DJ invitado {{sufijo}}","descripcion":"Set de 3 horas","precio":800000,"categoria":"servicio_adicional"}` |
| 103 | `GET` | `/servicios/:id` | Admin | 200 | 404 | — |
| 104 | `PUT` | `/servicios/:id` | Admin | 200 | 422 | `{"descripcion":"Set internacional de 3 horas"}` |
| 105 | `PATCH` | `/servicios/:id` | Admin | 200 | 404 | `{"precio":850000}` |
| 106 | `PATCH` | `/servicios/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |

</details>

<details>
<summary><b>011 Empleados</b> · 11 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 107 | `GET` | `/categorias-empleados` | Admin | 200 | 401 | — |
| 108 | `POST` | `/categorias-empleados` | Admin | 201 | 403 | `{"nombre":"Bartender {{sufijo}}","descripcion":"Prepara cocteles"}` |
| 109 | `GET` | `/categorias-empleados/:id` | Admin | 200 | 404 | — |
| 110 | `PUT` | `/categorias-empleados/:id` | Admin | 200 | 409 | `{"descripcion":"Barra principal y VIP"}` |
| 111 | `PATCH` | `/categorias-empleados/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 112 | `GET` | `/empleados` | Admin | 200 | 403 | — |
| 113 | `POST` | `/empleados` | Admin | 201 | 422 | `{"primerNombre":"Andrea","primerApellido":"Mesa","tipoDocumento":"CC","numeroDocumento":"50{{sufijo}}1","fechaNacimiento":"1995-09-09","telefono":"3159990000","correo":"andrea.{{sufijo}}@discoteca.local","idCategoria":1,"fechaIngreso":"{{hoy}}","aceptaDatos":true}` |
| 114 | `GET` | `/empleados/:id` | Admin | 200 | 404 | — |
| 115 | `PUT` | `/empleados/:id` | Admin | 200 | 422 | `{"telefono":"3150001111"}` |
| 116 | `PATCH` | `/empleados/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 117 | `GET` | `/reportes/empleados` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>012 Agenda de empleados</b> · 6 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 118 | `GET` | `/agenda-empleados` | Admin | 200 | 422 | — |
| 119 | `POST` | `/agenda-empleados` | Admin | 201 | 409 | `{ "idEmpleado": {{idEmpleado}}, "idServicio": 3, "titulo": "Set del viernes", "descripcion": "Noche de reggaeton", "inicio": "{{dia40}}T22:00", "fin": "{{dia41}}T03:00" }` |
| 120 | `GET` | `/agenda-empleados/:id` | Admin | 200 | 404 | — |
| 121 | `PUT` | `/agenda-empleados/:id` | Admin | 200 | 422 | `{"titulo":"Set del viernes (largo)"}` |
| 122 | `PATCH` | `/agenda-empleados/:id/estado` | Admin | 200 | 409 | `{"estado":"completada"}` |
| 123 | `GET` | `/reportes/agenda-empleados` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>013 Reservas</b> · 17 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 124 | `GET` | `/clientes/me/reservas` | Cliente | 200 | 403 | — |
| 125 | `POST` | `/clientes/me/reservas` | Cliente | 201 | 422 | `{"fecha":"{{dia57}}","horaInicio":"22:00","idEspacio":2,"numeroPersonas":4}` |
| 126 | `PATCH` | `/clientes/me/reservas/:id/cancelacion` | Cliente | 200 | 403 | — |
| 127 | `GET` | `/espacios` | Empleado | 200 | 401 | — |
| 128 | `POST` | `/espacios` | Admin | 201 | 403 | `{"nombre":"Sala VIP {{sufijo}}","tipo":"sala_vip","zona":"Segundo piso","capacidad":12,"consumoMinimo":1200000}` |
| 129 | `GET` | `/espacios/:id` | Admin | 200 | 404 | — |
| 130 | `PUT` | `/espacios/:id` | Admin | 200 | 422 | `{"zona":"Segundo piso norte"}` |
| 131 | `PATCH` | `/espacios/:id/estado` | Admin | 200 | 422 | `{"estado":"inactivo"}` |
| 132 | `GET` | `/espacios/disponibles` | Empleado | 200 | 422 | — |
| 133 | `GET` | `/reportes/reservas` | Admin | 200 | 422 | — |
| 134 | `GET` | `/reservas` | Empleado | 200 | 403 | — |
| 135 | `POST` | `/reservas` | Empleado | 201 | 409 | `{ "fecha": "{{dia30}}", "horaInicio": "22:00", "horaFin": "03:00", "idEspacio": {{idEspacio}}, "numeroPersonas": 10, "idCliente": {{idCliente}} }` |
| 136 | `GET` | `/reservas/:id` | Admin | 200 | 404 | — |
| 137 | `PUT` | `/reservas/:id` | Admin | 200 | 422 | `{"numeroPersonas":8}` |
| 138 | `DELETE` | `/reservas/:id` | Admin | 204 | 409 | — |
| 139 | `GET` | `/reservas/:id/detalles` | Admin | 200 | 404 | — |
| 140 | `PATCH` | `/reservas/:id/estado` | Admin | 200 | 409 | `{"estado":"confirmada"}` |

</details>

<details>
<summary><b>014 Eventos y fichas tecnicas</b> · 19 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 141 | `GET` | `/eventos` | Empleado | 200 | 403 | — |
| 142 | `POST` | `/eventos` | Empleado | 201 | 422 | `{"nombre":"Noche de los 80 {{sufijo}}","tipo":"tematico","descripcion":"Exitos de los ochenta","ubicacion":"Pista principal","inicio":"{{dia70}}T21:00","fin":"{{dia71}}T03:00","capacidadMaxima":300}` |
| 143 | `GET` | `/eventos/:id` | Admin | 200 | 404 | — |
| 144 | `PUT` | `/eventos/:id` | Admin | 200 | 422 | `{"descripcion":"Con concurso de baile"}` |
| 145 | `DELETE` | `/eventos/:id` | Admin | 204 | 422 | `{"motivo":"Baja de la prueba Postman"}` |
| 146 | `POST` | `/eventos/:id/adjuntos` | Admin | 201 | 422 | `{"url":"https://archivos.discoteca.local/eventos/plan.pdf","nombreArchivo":"plan.pdf","tamanoBytes":200000}` |
| 147 | `GET` | `/eventos/:id/asistentes` | Admin | 200 | 404 | — |
| 148 | `PATCH` | `/eventos/:id/estado` | Admin | 200 | 409 | `{"estado":"en_curso"}` |
| 149 | `GET` | `/fichas-tecnicas` | Empleado | 200 | 403 | — |
| 150 | `POST` | `/fichas-tecnicas` | Empleado | 201 | 409 | `{ "idEvento": {{idEvento}}, "tematica": "Retro 80s", "franjaInicio": "{{dia70}}T21:00", "franjaFin": "{{dia71}}T03:00", "cantidadInvitados": 250, "servicios": [ { "idServicio": 3, "cantidad": 1 }, { "idServicio": 5, "cantidad": 1 } ] }` |
| 151 | `GET` | `/fichas-tecnicas/:id` | Admin | 200 | 404 | — |
| 152 | `PUT` | `/fichas-tecnicas/:id` | Admin | 200 | 422 | `{"cantidadInvitados":260}` |
| 153 | `DELETE` | `/fichas-tecnicas/:id` | Admin | 204 | 404 | — |
| 154 | `PATCH` | `/fichas-tecnicas/:id/estado` | Admin | 200 | 422 | `{"estado":"en_proceso"}` |
| 155 | `PATCH` | `/fichas-tecnicas/:id/servicios/:idServicio` | Admin | 200 | 404 | `{"registrado":true}` |
| 156 | `GET` | `/reportes/eventos` | Admin | 200 | 422 | — |
| 157 | `GET` | `/reportes/fichas-tecnicas` | Admin | 200 | 422 | — |
| 158 | `GET` | `/tematicas` | Empleado | 200 | 401 | — |
| 159 | `POST` | `/tematicas` | Admin | 201 | 422 | `{"nombre":"Retro {{sufijo}}"}` |

</details>

<details>
<summary><b>015 Agenda de eventos y fiestas privadas</b> · 18 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 160 | `GET` | `/agenda-eventos` | Empleado | 200 | 403 | — |
| 161 | `POST` | `/agenda-eventos` | Empleado | 201 | 422 | `{ "idEvento": {{idEventoAgenda}}, "titulo": "Ensayo de luces", "tipo": "otro", "inicio": "{{dia80}}T18:00", "fin": "{{dia80}}T20:00" }` |
| 162 | `GET` | `/agenda-eventos/:id` | Admin | 200 | 404 | — |
| 163 | `PUT` | `/agenda-eventos/:id` | Admin | 200 | 422 | `{"inicio":"{{dia80}}T15:00","fin":"{{dia80}}T17:30"}` |
| 164 | `PUT` | `/agenda-eventos/:id/asignaciones` | Admin | 200 | 403 | `{"empleados":[1],"servicios":[3]}` |
| 165 | `PATCH` | `/agenda-eventos/:id/estado` | Admin | 200 | 422 | `{"estado":"en_progreso"}` |
| 166 | `GET` | `/agenda-eventos/:id/notificaciones` | Admin | 200 | 404 | — |
| 167 | `GET` | `/agenda-eventos/:id/servicios` | Admin | 200 | 404 | — |
| 168 | `GET` | `/cartelera` | Sin token | 200 | 422 | — |
| 169 | `GET` | `/clientes/me/eventos` | Cliente | 200 | 403 | — |
| 170 | `POST` | `/clientes/me/eventos` | Cliente | 201 | 422 | `{"nombre":"Cumpleanos {{sufijo}}","inicio":"{{dia90}}T21:00","fin":"{{dia91}}T02:00","descripcion":"Celebracion de 30","invitados":40,"servicios":[{"idServicio":4,"cantidad":1}]}` |
| 171 | `GET` | `/clientes/me/eventos/:id` | Cliente | 200 | 404 | — |
| 172 | `PUT` | `/clientes/me/eventos/:id` | Cliente | 200 | 422 | `{"invitados":45}` |
| 173 | `PATCH` | `/clientes/me/eventos/:id/cancelacion` | Cliente | 200 | 404 | — |
| 174 | `PUT` | `/clientes/me/eventos/:id/servicios` | Cliente | 200 | 422 | `{"servicios":[{"idServicio":5,"cantidad":2}]}` |
| 175 | `GET` | `/configuracion/recordatorios-eventos` | Admin | 200 | 403 | — |
| 176 | `PUT` | `/configuracion/recordatorios-eventos` | Admin | 200 | 422 | `{"tipos":[{"tipo":"reunion","horasAntelacion":24}]}` |
| 177 | `GET` | `/reportes/agenda-eventos` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>016 Pedidos</b> · 12 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 178 | `GET` | `/clientes/me/pedidos` | Cliente | 200 | 403 | — |
| 179 | `POST` | `/clientes/me/pedidos` | Cliente | 201 | 409 | `{ "idReserva": {{idReservaCliente}}, "metodoPagoPrevisto": "tarjeta", "items": [ { "idProducto": 2, "cantidad": 1 } ] }` |
| 180 | `GET` | `/clientes/me/pedidos/:id` | Cliente | 200 | 403 | — |
| 181 | `PUT` | `/clientes/me/pedidos/:id` | Cliente | 200 | 403 | `{"items":[{"idProducto":2,"cantidad":2}]}` |
| 182 | `GET` | `/pedidos` | Empleado | 200 | 403 | — |
| 183 | `POST` | `/pedidos` | Empleado | 201 | 409 | `{ "ubicacion": "Mesa 12", "idEmpleado": 1, "metodoPagoPrevisto": "tarjeta", "items": [ { "idProducto": {{idProducto}}, "cantidad": 2 }, { "idProducto": 5, "cantidad": 1 } ] }` |
| 184 | `GET` | `/pedidos/:id` | Admin | 200 | 404 | — |
| 185 | `PUT` | `/pedidos/:id` | Admin | 200 | 422 | `{"ubicacion":"Mesa 14"}` |
| 186 | `PATCH` | `/pedidos/:id/cliente` | Admin | 200 | 409 | `{ "idCliente": {{idCliente}} }` |
| 187 | `GET` | `/pedidos/:id/detalles` | Admin | 200 | 404 | — |
| 188 | `PATCH` | `/pedidos/:id/estado` | Admin | 200 | 409 | `{"estado":"en_preparacion"}` |
| 189 | `GET` | `/reportes/pedidos` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>017 Ventas</b> · 10 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 190 | `POST` | `/pedidos/:id/cobro` | Empleado | 201 | 409 | `{"metodoPago":"tarjeta"}` |
| 191 | `GET` | `/reportes/ventas` | Admin | 200 | 422 | — |
| 192 | `GET` | `/ventas` | Empleado | 200 | 422 | — |
| 193 | `POST` | `/ventas` | Empleado | 201 | 422 | `{ "idCliente": {{idCliente}}, "metodoPago": "efectivo", "items": [ { "idProducto": {{idProducto}}, "cantidad": 2 }, { "idServicio": 3, "cantidad": 1 } ] }` |
| 194 | `GET` | `/ventas/:id` | Admin | 200 | 404 | — |
| 195 | `GET` | `/ventas/:id/comprobante` | Admin | 200 | 409 | — |
| 196 | `POST` | `/ventas/:id/comprobante/envio` | Admin | 200 | 409 | — |
| 197 | `GET` | `/ventas/:id/detalles` | Admin | 200 | 404 | — |
| 198 | `PATCH` | `/ventas/:id/estado` | Admin | 200 | 403 | `{"estado":"pagada"}` |
| 199 | `POST` | `/ventas/comprobantes` | Admin | 200 | 409 | `{ "ids": [ 1, {{idVenta}} ] }` |

</details>

<details>
<summary><b>018 Notificaciones (Telegram)</b> · 32 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 200 | `GET` | `/campanas` | Empleado | 200 | 403 | — |
| 201 | `POST` | `/campanas` | Empleado | 201 | 403 | `{ "tipo": "promocion", "titulo": "{{nombre}}, viernes de cocteles", "cuerpo": "2x1 en cocteles de 9 a 11 p. m.", "imagenUrl": "https://picsum.photos/id/431/800/500.jpg", "idLista": {{idLista}}, "programadaPara": "{{dia5}}T16:00", "recurrencia": "semanal" }` |
| 202 | `GET` | `/campanas/:id` | Admin | 200 | 404 | — |
| 203 | `PUT` | `/campanas/:id` | Admin | 200 | 422 | `{"titulo":"{{nombre}}, viernes de cocteles 2x1"}` |
| 204 | `POST` | `/campanas/:id/envio` | Admin | 200 | 409 | — |
| 205 | `PATCH` | `/campanas/:id/estado` | Admin | 200 | 409 | `{"estado":"pausada"}` |
| 206 | `GET` | `/campanas/metricas` | Admin | 200 | 403 | — |
| 207 | `GET` | `/clientes/me/suscripciones` | Cliente | 200 | 403 | — |
| 208 | `PUT` | `/clientes/me/suscripciones` | Cliente | 200 | 422 | `{"promocion":true,"cumpleanos":true}` |
| 209 | `GET` | `/configuracion/cumpleanos` | Empleado | 200 | 403 | — |
| 210 | `PUT` | `/configuracion/cumpleanos` | Empleado | 200 | 422 | `{"cupon":"CUMPLE15","beneficio":"15 % de descuento en tu consumo"}` |
| 211 | `POST` | `/configuracion/cumpleanos/ejecucion` | Empleado | 200 | 403 | — |
| 212 | `GET` | `/listas` | Empleado | 200 | 403 | — |
| 213 | `POST` | `/listas` | Empleado | 201 | 422 | `{ "nombre": "Frecuentes Envigado {{sufijo}}", "tipoNotificacion": "promocion", "criterios": { "categoria": 2, "ciudad": "Envigado" }, "miembros": [ {{idCliente}} ] }` |
| 214 | `GET` | `/listas/:id` | Empleado | 200 | 404 | — |
| 215 | `PUT` | `/listas/:id` | Empleado | 200 | 422 | `{"criterios":{"categoria":2}}` |
| 216 | `DELETE` | `/listas/:id` | Empleado | 200 | 409 | — |
| 217 | `GET` | `/listas/:id/exportacion` | Empleado | 200 | 404 | — |
| 218 | `POST` | `/listas/:id/importacion` | Empleado | 200 | 422 | `{"documentos":["1036222333","0000000"]}` |
| 219 | `POST` | `/listas/:id/miembros` | Empleado | 200 | 422 | `{"agregar":[1],"quitar":[]}` |
| 220 | `GET` | `/plantillas` | Empleado | 200 | 403 | — |
| 221 | `POST` | `/plantillas` | Admin | 201 | 422 | `{"nombre":"Jueves de salsa {{sufijo}}","tipo":"promocion","titulo":"{{nombre}}, jueves de salsa","cuerpo":"Clases gratis desde las 9 p. m."}` |
| 222 | `GET` | `/plantillas/:id` | Admin | 200 | 404 | — |
| 223 | `PUT` | `/plantillas/:id` | Admin | 200 | 403 | `{"cuerpo":"Clases gratis de salsa desde las 9 p. m."}` |
| 224 | `DELETE` | `/plantillas/:id` | Admin | 200 | 409 | — |
| 225 | `POST` | `/plantillas/:id/duplicado` | Admin | 201 | 404 | — |
| 226 | `POST` | `/plantillas/:id/prueba` | Admin | 200 | 404 | — |
| 227 | `POST` | `/suscripciones/baja` | Sin token | 200 | 422 | — |
| 228 | `POST` | `/telegram/clientes/:id/vinculos` | Empleado | 201 | 404 | — |
| 229 | `POST` | `/telegram/vinculos` | Admin | 201 | 401 | — |
| 230 | `GET` | `/telegram/vinculos/me` | Admin | 200 | 401 | — |
| 231 | `DELETE` | `/telegram/vinculos/me` | Admin | 200 | 404 | — |

</details>

<details>
<summary><b>019 Programa de puntos</b> · 13 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 232 | `GET` | `/clientes/me/puntos` | Cliente | 200 | 403 | — |
| 233 | `POST` | `/puntos/canjes` | Empleado | 201 | 409 | `{"idCliente":6,"idRecompensa":1}` |
| 234 | `GET` | `/puntos/clientes` | Empleado | 200 | 422 | — |
| 235 | `GET` | `/puntos/clientes/:idCliente` | Empleado | 200 | 404 | — |
| 236 | `GET` | `/puntos/clientes/:idCliente/movimientos` | Empleado | 200 | 422 | — |
| 237 | `GET` | `/puntos/recompensas` | Empleado | 200 | 403 | — |
| 238 | `POST` | `/puntos/recompensas` | Admin | 201 | 422 | `{"nombre":"Entrada VIP {{sufijo}}","tipo":"entrada_gratis","puntosRequeridos":500}` |
| 239 | `GET` | `/puntos/recompensas/:id` | Admin | 200 | 404 | — |
| 240 | `PUT` | `/puntos/recompensas/:id` | Admin | 200 | 409 | `{"puntosRequeridos":450,"stock":10}` |
| 241 | `GET` | `/puntos/reglas` | Admin | 200 | 403 | — |
| 242 | `POST` | `/puntos/reglas` | Admin | 201 | 409 | `{ "tipo": "por_producto", "idProducto": {{idProducto}}, "puntos": 100 }` |
| 243 | `PUT` | `/puntos/reglas/:id` | Admin | 200 | 422 | `{"puntos":120}` |
| 244 | `GET` | `/reportes/puntos` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>020 Medicion y desempeno</b> · 6 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 245 | `GET` | `/indicadores/programacion-servicios` | Admin | 200 | 422 | — |
| 246 | `GET` | `/indicadores/servicios-solicitados` | Admin | 200 | 403 | — |
| 247 | `GET` | `/indicadores/tematicos-vs-privadas` | Admin | 200 | 422 | — |
| 248 | `GET` | `/indicadores/top-clientes` | Empleado | 200 | 422 | — |
| 249 | `GET` | `/indicadores/top-tematicas` | Admin | 200 | 422 | — |
| 250 | `GET` | `/indicadores/ventas-mensuales` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>021 Integracion API externa Telegram</b> · 1 endpoint</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 251 | `GET` | `/telegram/estado` | Admin | 200 | 403 | — |

</details>

<details>
<summary><b>022 Administracion del bot de Telegram</b> · 8 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 252 | `GET` | `/telegram/bot` | Admin | 200 | 403 | — |
| 253 | `PUT` | `/telegram/bot` | Admin | 200 | 422 | `{"descripcionCorta":"Ibiza Night Club - Envigado. Reservas, eventos y promociones."}` |
| 254 | `PUT` | `/telegram/bot/comandos` | Admin | 200 | 422 | `{"comandos":[{"comando":"ayuda","descripcion":"Ver los comandos"},{"comando":"baja","descripcion":"Dejar de recibir promociones"}]}` |
| 255 | `PATCH` | `/telegram/bot/polling` | Admin | 200 | 422 | `{"activo":true}` |
| 256 | `POST` | `/telegram/bot/mensajes` | Admin | 201 | 409 | `{"idVinculo":1,"texto":"Prueba del panel"}` (requiere un chat real) |
| 257 | `GET` | `/telegram/vinculos` | Admin | 200 | 422 | — |
| 258 | `PATCH` | `/telegram/vinculos/:id/estado` | Admin | 200 | 409 | `{"estado":"inactivo","motivo":"Cambio de telefono"}` |
| 259 | `GET` | `/telegram/envios` | Admin | 200 | 422 | — |

</details>

<details>
<summary><b>2026-12-05 · Permisos como paquetes y ubicaciones</b> · 3 endpoints</summary>

| # | Método | Ruta | Token | Éxito | Errores probados | Cuerpo de ejemplo |
|---|---|---|---|---|---|---|
| 260 | `PUT` | `/permisos/:id` | Admin | 200 | 409 | `{"descripcion":"Paquete editado","acciones":[1]}` |
| 261 | `GET` | `/ubicaciones/departamentos` | Sin token | 200 | 404 | — |
| 262 | `GET` | `/ubicaciones/departamentos/:codigo/municipios` | Sin token | 200 | 404 | — |

</details>

---

## Cómo se trabajó

### 1. Insumos

El trabajo partió de los documentos de la carpeta [`SRC/`](SRC/):

- **SRS v2.0** (`SRS-Discoteca-v2.0.md`): 20 características, 145 historias de usuario, 207 requerimientos funcionales, requerimientos no funcionales, reglas de negocio (`RN-xx`) y una lista de asuntos pendientes (`TBD-xx`).
- **Historias de usuario** (`historias-usuario-Discoteca.md`), con sus escenarios de aceptación.
- **Modelo físico original** (`schemadatabases.sql`), la base de datos dada por el curso. Ya no está en el repositorio: quedó incorporado en [`BACKEND/database/01_schema.sql`](BACKEND/database/01_schema.sql) con los cambios mínimos de [`CAMBIOS.md`](BACKEND/database/CAMBIOS.md).

### 2. Metodología: Spec-Driven Development con GitHub spec-kit

En lugar de programar directamente desde los documentos, cada característica del SRS se convirtió en una **spec** y siguió el ciclo de spec-kit:

```
/speckit.constitution  →  reglas del proyecto (una sola vez)
        │
/speckit.specify       →  specs/NNN-modulo/spec.md          historias, escenarios, FR, RN, criterios de éxito
        │
/speckit.clarify       →  ## Clarifications en spec.md       se resuelven las dudas (TBD) con el equipo
        │
/speckit.plan          →  plan.md, research.md, data-model.md, contracts/api.md, quickstart.md
        │
/speckit.tasks         →  tasks.md                          tareas ordenadas por historia de usuario
        │
/speckit.implement     →  pruebas + código                  las tareas se marcan [X] al terminarlas
```

- **Constitución** ([`.specify/memory/constitution.md`](.specify/memory/constitution.md), v2.1.0). Son las reglas que toda spec y todo plan deben cumplir: la especificación manda; capas POO con encapsulamiento; seguridad y privacidad por defecto; integridad de datos con las reglas en el servidor; pruebas no negociables; simplicidad. Cada `plan.md` tiene una tabla *Constitution Check* que verifica estos principios.
- **Trazabilidad**: cada requisito de una spec (`FR-001`) cita el requerimiento del SRS del que viene (`RF-VEN-01`). El código y las pruebas citan las historias y reglas que implementan (`HU-120`, `RN-34`). Así se puede ir de una línea de código a la historia de usuario que la justifica.
- **Una spec a la vez**: se avanzó en orden (001 → 021). Cada spec quedó completa antes de pasar a la siguiente: documentos, pruebas en verde y cambios de base de datos documentados.

### 3. Ciclo de cada spec

1. **Especificar**: historias en formato «Como… quiero… para…», escenarios de aceptación «Dado / Cuando / Entonces», requisitos funcionales, reglas de negocio, casos límite y criterios de éxito medibles.
2. **Aclarar**: cada duda (`[NEEDS CLARIFICATION]` o `TBD-xx` del SRS) se decidió con el equipo y quedó registrada como pregunta y respuesta en la sección `## Clarifications` de la spec.
3. **Planificar**: decisiones técnicas con su justificación (`research.md`), modelo de datos, contrato REST de cada endpoint y guía de prueba rápida.
4. **Probar primero**: cada escenario de aceptación se convirtió en una prueba Jest (una `describe` por historia de usuario), con su caso de éxito y su caso de error.
5. **Implementar** modelo → servicio → controlador → ruta, siguiendo las convenciones POO de la constitución.
6. **Verificar** la suite completa (no solo la spec nueva) y, desde que existe la colección, Newman contra la API real.
7. **Documentar los cambios a la base** en `BACKEND/database/CAMBIOS.md`, respetando la regla de **cambio mínimo**: se conservan los nombres del modelo físico original y solo se agrega lo que una spec exige.

### 4. Decisiones del equipo

Los asuntos pendientes del SRS se resolvieron con valores por defecto **configurables**:

| Asunto | Decisión |
|---|---|
| Aforo y cover (TBD-04, TBD-08) | Aforo único de 300 personas con alerta al 90 %; no se cobra cover |
| Niveles VIP (TBD-05) | Plata, Oro, Platino y Diamante, configurables; la condición VIP se asigna manualmente |
| Puntos (TBD-07) | 1 punto por cada $ 1.000 pagados y 10 puntos por ingreso (una vez por noche); sin vencimiento |
| Impuestos (TBD-03) | Precios con impuestos incluidos; comprobante interno, sin factura electrónica DIAN |
| Domicilios (TBD-09) | No hay: los pedidos se consumen en el local |
| Cócteles (TBD-10) | Se venden por unidad, como productos, sin recetas |
| Reportes del «cliente» (TBD-11) | Son para el dueño: los ven el Administrador y el Empleado con permiso |
| Exportaciones | La API entrega JSON; la interfaz muestra listados y comprobantes listos para imprimir |
| Canal de notificaciones | **Telegram Bot API**, con el correo como respaldo, para todos los avisos y todos los roles |
| Alcance de esta entrega | Backend (specs 001–022) e interfaz web con una pantalla por historia de usuario |

### 5. Justificación de la API elegida: Telegram Bot API

El enunciado sugería consumir APIs como **Open-Meteo** (clima) o **Last.fm** (música).
Se decidió usar la **Telegram Bot API** por las siguientes razones:

#### Interacción bidireccional, no solo lectura
Open-Meteo y Last.fm son APIs de **solo consulta**: se hace una petición GET y se muestra
el resultado. Telegram permite **recibir y enviar** mensajes, lo que obliga a manejar
peticiones GET y POST, procesar actualizaciones (`getUpdates` / webhooks) y responder
según la entrada del usuario. Esto ejercita más conceptos del consumo de APIs REST.

#### Manejo de autenticación con token
Open-Meteo no requiere autenticación. Telegram exige un **token del bot** (obtenido con
@BotFather), lo que permitió practicar el manejo seguro de credenciales
(variables de entorno / archivo `.env` excluido del repositorio).

#### Caso de uso real y demostrable
El bot puede probarse desde cualquier celular en tiempo real, lo que facilita la
demostración del proyecto incluso sin abrir la interfaz web. Desde la spec 022, el administrador también gestiona el bot (perfil, comandos, vínculos y pausa de la recepción) desde el frontend.
El bot `@IbizaNightClubBot` vincula la cuenta del cliente con `/start <código>` (el código sale de un enlace de un solo uso válido 30 minutos), responde `/ayuda`, da de baja las notificaciones con `/baja` o con el botón «Darme de baja», y envía avisos, campañas con foto y felicitaciones de cumpleaños. Si el cliente bloquea el bot, el vínculo se desactiva automáticamente.

#### Extensibilidad
Telegram funciona como **interfaz**, no como fuente de datos. Esto permite integrar
otras APIs dentro del bot más adelante (por ejemplo, un comando `/clima` que consulte
Open-Meteo), así que las ideas sugeridas no se descartan: se pueden incorporar.

#### Documentación y límites de uso
La Bot API es gratuita, está bien documentada (https://core.telegram.org/bots/api)
y sus límites de uso son suficientes para un proyecto académico.

#### Comparación resumida

| Criterio                    | Open-Meteo | Last.fm      | Telegram Bot API |
|-----------------------------|------------|--------------|------------------|
| Requiere autenticación      | No         | Sí (API key) | Sí (token)       |
| Tipo de interacción         | Lectura    | Lectura      | Lectura y escritura |
| Métodos HTTP usados         | GET        | GET          | GET y POST       |
| Interacción con el usuario  | No         | No           | Sí, en tiempo real |
| Integrable con otras APIs   | —          | —            | Sí               |

#### Desventajas consideradas
- Requiere crear un bot y gestionar un token (más configuración inicial).
- Depende de que el usuario tenga una cuenta de Telegram.
- Con *polling*, el programa debe mantenerse en ejecución para responder.

Se consideró que estas desventajas eran aceptables frente al mayor valor de aprendizaje.

### 6. Herramientas de trabajo

- **GitHub spec-kit**: comandos en [`.github/skills/`](.github/skills/), plantillas y scripts en [`.specify/`](.specify/).
- **Claude Code** (asistente de programación con IA) para redactar specs, planes y tareas, escribir pruebas y código y verificar, siguiendo el ciclo de spec-kit. Las decisiones de alcance y de negocio las tomó el equipo; cada cambio se validó con la suite de pruebas antes de darlo por terminado.
- **Git y GitHub** con Gitflow: `main` (versiones publicadas), `develop`, una rama `feature/` por spec con su pull request, y ramas `release/` con etiqueta de versión.
- **MySQL** para la base de datos, y **Postman y Newman** para probar la API.

---

## Estado del proyecto

- ✅ **Backend completo**: 22 specs implementadas, con sus pruebas y documentación.
- ✅ Pruebas en verde: 435 de Jest y 2 187 aserciones de Newman.
- ✅ Integración con Telegram probada en vivo.
- ✅ **Frontend completo** (`FRONTEND/`): 90 pantallas de las specs 001–022 que consumen los endpoints de la API, specs de interfaz 000–022, adaptado a celular, tableta y escritorio (320 a 1920 px), con animaciones y respeto por `prefers-reduced-motion`.
- ✅ Interfaz verificada con navegador automatizado: todas las pantallas sin errores de consola ni desborde, y los 10 escenarios de error superados (`FRONTEND/docs/escenarios-error.md`).

---

## Autores

- Emmanuel Vélez Villa
- Dylan Alexis Muñetón Orrego
- Juan Pablo Murillo Murillo
