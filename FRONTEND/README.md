# Frontend · Ibiza Night Club

Interfaz web del **Sistema de Gestión Integral para Discoteca**. Es HTML5, CSS3 y JavaScript vanilla con módulos ES, organizada con **Atomic Design**, y consume solo la API propia ([`../BACKEND`](../BACKEND/README.md)).

- **Sin frameworks, librerías, npm ni bundlers.** Se sirve como archivos estáticos.
- **90 pantallas** de las specs 001–022 (panel administrativo, portal del cliente, acceso y sitio público), incluida la administración del bot de Telegram.
- **Specs de interfaz** en [`specs/`](specs/README.md) y **pruebas** en [`docs/`](docs/).

---

## 1. Cómo arrancar

### 1.1 Requisitos

- La API encendida (ver [`../BACKEND/README.md`](../BACKEND/README.md)): `npm run db:reset` y `npm run dev` → `http://localhost:3000/api/v1`.
- Node.js 20+ (solo para generar `src/env.js`).
- Un servidor estático en el **puerto 5500**. Es el origen que el backend acepta en `CORS_ORIGIN` y el que usa `APP_URL` para los enlaces de los correos.

### 1.2 Pasos

```bash
cd FRONTEND
cp .env.example .env              # 1. variables del cliente (ajuste API_URL si la API no está en localhost:3000)
node scripts/generar-env.mjs      # 2. convierte .env en src/env.js (el navegador no lee archivos .env)
```

3. Sirva la carpeta `FRONTEND/` en el puerto 5500 con cualquiera de estas opciones:
   - VS Code → extensión **Live Server** → «Open with Live Server» sobre `index.html` (usa el 5500 por defecto). Si abre la carpeta raíz del proyecto, la dirección es `http://localhost:5500/FRONTEND/`.
   - `python -m http.server 5500`
   - `npx http-server -p 5500` (herramienta externa; el proyecto no depende de ella).
4. Abra `http://localhost:5500/`. La portada pública lleva a «Ingresar».

### 1.3 Claves de inicio de sesión (una por perfil)

Datos de `npm run db:reset`. En «Usuario» se puede escribir el usuario o el correo.

| Perfil (rol) | Usuario | Correo | Contraseña | Entra a |
|---|---|---|---|---|
| Administrador | `admin` | `admin@discoteca.local` | `Discoteca2026*` | Panel completo, incluida la administración del bot de Telegram |
| Supervisor | `supervisor` | `supervisor@discoteca.local` | `Discoteca2026*` | Panel con los módulos de su rol |
| Empleado | `empleado` | `empleado@discoteca.local` | `Discoteca2026*` | Panel con los módulos de su rol |
| Personal de ingreso | `portero` | `portero@discoteca.local` | `Discoteca2026*` | Panel; en los datos de prueba solo tiene `clientes.ver` (ver `CAMBIOS.md`) |
| Cliente | `cliente` | `cliente@discoteca.local` | `Discoteca2026*` | Portal «Mi espacio»: perfil y QR, reservas, fiestas privadas, pedidos, puntos y notificaciones |

Son cuentas de prueba locales; cambie las contraseñas antes de usar el sistema con datos reales.

### 1.4 Variables (`.env`)

| Variable | Valor por defecto | Para qué |
|---|---|---|
| `API_URL` | `http://localhost:3000/api/v1` | URL base de la API, con la versión |
| `TIEMPO_ESPERA_MS` | `15000` | Tiempo máximo de cada petición |
| `LIMITE_PAGINA` | `10` | Registros por página (1–100) |
| `NOMBRE_APP` | `Ibiza Night Club` | Nombre comercial en la interfaz |

Aquí no van secretos: todo lo que llega al navegador es público. `src/env.js` se versiona con los valores por defecto; `.env` no.

### 1.5 Enlaces de los correos

El backend arma los enlaces con `APP_URL` (`http://localhost:5500`):

- `APP_URL/restablecer.html?token=…` → [`restablecer.html`](restablecer.html) reenvía a `src/pages/acceso/restablecer.html` conservando el token.
- `APP_URL/baja?token=…` → [`baja/index.html`](baja/index.html) (servidores que redirigen carpetas) o [`baja.html`](baja.html) (servidores con URLs limpias) reenvían a `src/pages/publico/baja.html`.

### 1.6 Problemas comunes

| Síntoma | Causa y solución |
|---|---|
| «No se pudo conectar con el servidor…» | La API está apagada o `API_URL` no coincide. Encienda el backend o corrija `.env` y vuelva a ejecutar `node scripts/generar-env.mjs`. |
| Error de CORS en la consola | El frontend no está en el puerto 5500. Use ese puerto o agregue el origen a `CORS_ORIGIN` del backend. |
| Las páginas no cargan los módulos (`file://`) | Los módulos ES exigen un servidor HTTP: no abra los `.html` con doble clic. |
| Panel vacío: sin datos, sin nombre en la barra ni «Cerrar sesión» | Un fragmento (`.html` de un componente) llegó cortado. Con Live Server ya está resuelto: cada fragmento empieza con un comentario-marca que no debe borrarse (ver `src/services/parciales.service.js`). |
| «Las actividades… no salen» en la agenda | Revise la vista: «Semana», «Día» y «Mes» filtran por fecha; «Todas» muestra todo. |

---

## 2. Cómo está hecho

### 2.1 Atomic Design

```text
FRONTEND/
├── index.html                    # lleva a la portada pública
├── restablecer.html, baja.html, baja/index.html   # reenvío de enlaces de correo
├── assets/css/                   # estilos.css (entrada única), variables.css, base.css, responsive.css, animaciones.css
├── assets/img/                   # logo.svg (emblema de la marca), favicon, sprite de íconos, imagen de eventos
├── scripts/generar-env.mjs       # .env → src/env.js
├── src/
│   ├── config.js · env.js        # URL de la API y rutas de navegación
│   ├── services/                 # api.js (único cliente HTTP) + un servicio por recurso
│   ├── atoms/        (12)        # botón, campo, etiqueta, ícono, insignia, enlace, logo, título, dato, cargador, casilla, código QR
│   ├── molecules/    (9)         # campo de formulario, buscador, aviso, estados de carga, paginador, tarjeta de dato, detalle, grupo de botones, barra de progreso
│   ├── organisms/    (17)        # tabla de datos, formulario, modal, pestañas, menú, barra, comprobante, cartelera, vínculo Telegram…
│   ├── templates/    (4)         # panel, autenticación, pública, contenido + parciales.js
│   └── pages/<modulo>/<pagina>.{html,js}   # 90 pantallas + vitrina/
├── specs/                        # specs de interfaz por módulo (spec, plan, tasks)
├── docs/                         # pruebas de interfaz, escenarios de error y capturas
├── README.md · CAMBIOS.md · .env.example
```

Cada componente tiene su `.html` (muestra) y su `.css` en la misma carpeta, y un `.js` solo cuando tiene comportamiento. `assets/css/estilos.css` importa todas las hojas en orden: tokens → base → átomos → moléculas → organismos → plantillas → `responsive.css` → `animaciones.css`.

**Vitrinas**: [`src/pages/vitrina/atomos.html`](src/pages/vitrina/atomos.html), [`moleculas.html`](src/pages/vitrina/moleculas.html), [`organismos.html`](src/pages/vitrina/organismos.html) y [`plantillas.html`](src/pages/vitrina/plantillas.html) muestran cada componente aislado, con su descripción y sus archivos. No llaman a la API.

### 2.2 Diseño, pantallas y movimiento

- **Menú lateral por secciones**: solo se ven los títulos; los enlaces de una sección se abren al presionar su título y se cierran al presionarlo otra vez. La sección de la pantalla actual empieza abierta y en dorado. Con 10 pantallas o menos se muestran los enlaces sin secciones. Las pantallas sin permiso no aparecen.
- **Cuenta en la barra superior**: la foto (iniciales) abre un menú con «Mi cuenta» y «Cerrar sesión».
- **Marca**: emblema `assets/img/logo.svg` (luna dorada sobre disco violeta) en el menú, la barra del celular, la cabecera pública, las pantallas de acceso y el favicon. Paleta violeta y dorado definida en `assets/css/variables.css`.
- **Tamaños de pantalla** (`assets/css/responsive.css`):

| Rango | Ancho | Cómo se adapta |
|---|---|---|
| XXL | ≥ 1600 px (y 1920 px) | Letra y ancho de contenido mayores; menú más ancho |
| XL | 1200–1599 px | Diseño base: menú fijo, rejillas de varias columnas |
| L | 900–1199 px | Menú más angosto; columnas laterales pasan debajo |
| M | 600–899 px | Menú deslizable con ☰ y fondo oscurecido; pestañas desplazables con el dedo |
| S | 360–599 px | Botones a lo ancho; filtros en dos columnas; diálogos como hoja inferior con título y botones fijos; notificaciones a lo ancho |
| XS | < 360 px | Logo compacto, textos largos ajustados |

  Además: objetivos de toque de 44 px y campos de 16 px en pantallas táctiles, celulares en horizontal e impresión (solo el contenido o el comprobante). Las tablas anchas se desplazan dentro de su tarjeta, sin mover la página.
- **Animaciones** (`assets/css/animaciones.css`): entrada escalonada de cada pantalla, filas y tarjetas que aparecen al llegar los datos, diálogos y notificaciones que emergen, tarjetas que se elevan al pasar el cursor, barras de progreso que crecen y el emblema que brilla. Se desactivan si el sistema pide reducir el movimiento (`prefers-reduced-motion`).

### 2.3 Reglas del JavaScript

El HTML ya trae toda la estructura. El JavaScript **no construye componentes**:

| Puede | No puede |
|---|---|
| Asignar `textContent`, `value`, `src`, `href` | `innerHTML` con HTML armado o datos externos |
| Clases de estado (`classList`), `hidden`, `disabled`, `checked`, `setCustomValidity`, `aria-*` | Escribir `className`, `style`, `dataset`, `type`, `required`, `min`, `max` o `role` |
| Clonar un `<template>` que ya está en el HTML (`cloneNode`) | `createElement` para armar tarjetas, filas o listas |
| Incluir parciales `.html` fijos (`templates/parciales.js`) | Datos simulados, otro backend o frameworks |

- **Solo `src/services/*.js` llama a `fetch`**, siempre a través de `src/services/api.js`.
- El átomo `dato` (`rellenar`) llena los nodos marcados con `data-campo`, `data-href`, `data-insignia`, `data-mostrar-si`, etc.

### 2.4 Sesión, rutas protegidas y errores

- **Login**: `POST /auth/login`. El JWT se guarda en `sessionStorage` (se borra al cerrar la pestaña) y nunca se escribe en el HTML ni en la consola.
- **Rutas protegidas**: cada página del panel llama a `montarPanel({ permiso })`. Esta función verifica la sesión con `GET /auth/sesion`; sin sesión, va al login con `?motivo=sesion&volver=`; sin el permiso de la página, abre «Acceso denegado». El menú y los botones se ocultan según los permisos (`data-permiso`).
- **401 con token**: se borra la sesión y se va al login con «Su sesión expiró».
- **403**: «No tiene permiso para realizar esta acción».
- **409 / 422**: el mensaje va junto al campo (`error.detalles[].campo`) o en el aviso del formulario.
- **Sin red / tiempo agotado / 500 / 502–504**: mensajes claros, sin detalles técnicos.
- **Estados**: cada consulta muestra «Cargando…», luego los datos, el mensaje de vacío o el bloque de error con «Reintentar».
- **Cerrar sesión**: `POST /auth/logout` y limpieza de `sessionStorage`.

### 2.5 Módulos

| Spec | Pantallas principales |
|---|---|
| 001 Roles y permisos | Roles, permisos, matriz de permisos por rol |
| 002 Usuarios | Usuarios (activar/inactivar en lote), detalle, reporte |
| 003 Acceso | Login, recuperar y restablecer contraseña, bitácora, mi cuenta, inicio del panel |
| 004–006 Inventario | Proveedores, productos y existencias, alertas de stock, compras con líneas |
| 007–009 Clientes | Clientes, categorías, VIP y niveles, control de ingreso con QR, aforo, ingresos |
| 010–012 Personal | Servicios, empleados y categorías, agenda de empleados |
| 013–015 Operación | Reservas y espacios, eventos, fichas técnicas, temáticas, agenda de eventos |
| 016–017 Ventas | Pedidos, nueva venta (con QR), comprobantes |
| 018 Notificaciones | Campañas, plantillas, listas, métricas, cumpleaños, baja por enlace |
| 019 Puntos | Puntos de clientes y canje, recompensas, reglas, reporte |
| 020 Indicadores | Seis indicadores por pestaña |
| 021–022 Telegram | Vínculo del cliente y administración del bot (perfil, comandos, vínculos, recepción, envíos) |
| Portal del cliente | Mi perfil y QR, mis reservas, mis fiestas privadas, mis pedidos, mis puntos, mis notificaciones |

---

## 3. Pruebas y documentación

- [`docs/pruebas-interfaz.md`](docs/pruebas-interfaz.md): guion por pantalla (éxito + error), verificación responsive (320, 390, 768, 1024, 1366 y 1920 px) y flujos de punta a punta.
- [`docs/escenarios-error.md`](docs/escenarios-error.md): 10 escenarios de error contra la API real, con captura de cada uno (10/10 correctos).
- [`docs/capturas/`](docs/capturas/): todas las pantallas en escritorio y celular, más las capturas de errores.
- [`specs/`](specs/README.md): una spec de interfaz por módulo (spec, plan, tareas), paralela a la del backend.
- Constitución del proyecto: [`../.specify/memory/constitution.md`](../.specify/memory/constitution.md) v2.2.0 (Principio V y anexo de frontend).

Cambios y decisiones: [`CAMBIOS.md`](CAMBIOS.md).
