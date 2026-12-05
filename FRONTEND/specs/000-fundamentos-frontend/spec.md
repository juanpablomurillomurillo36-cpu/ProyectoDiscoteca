# Especificación de interfaz: Fundamentos del frontend

**Rama**: `000-fundamentos-frontend` · **Creada**: 2026-12-04 · **Estado**: Implementada · actualizada 2026-12-05
**Constitución**: `.specify/memory/constitution.md` v2.2.0 (Principio V y anexo de frontend)

> Base común de todas las pantallas: estructura Atomic Design, cliente HTTP, sesión con JWT, rutas protegidas, manejo de errores, estados de interfaz y vitrinas de componentes. Las specs `001`–`022` de esta carpeta se apoyan en ella.

## Historias

### F-01 — Entrar al sistema y llegar a la pantalla de mi rol (P1)

- **Dado** un usuario activo, **cuando** inicia sesión, **entonces** el JWT se guarda en `sessionStorage` y llega al panel (rol interno) o a «Mi perfil» (rol Cliente).
- **Dado** que abre una página protegida sin sesión, **entonces** va al login con `?motivo=sesion&volver=<página>` y, al entrar, regresa a esa página.

### F-02 — Sesión vencida o sin permiso (P1)

- **Dado** que la API responde 401 con un token guardado, **entonces** se borra la sesión y se va al login con el aviso «Su sesión expiró».
- **Dado** que la API responde 403, **entonces** la pantalla muestra «No tiene permiso…» sin romperse; si la página entera exige un permiso que el rol no tiene, se abre «Acceso denegado».
- **Dado** un rol sin un permiso, **entonces** el menú y los botones de ese permiso no se muestran (`data-permiso`).

### F-03 — Estados de carga, vacío y error (P1)

- Toda consulta muestra «Cargando…», luego los datos, el mensaje de vacío o el bloque de error con «Reintentar».
- Sin conexión con la API: «No se pudo conectar con el servidor…»; tiempo agotado: «El servidor tardó demasiado en responder».

### F-04 — Validación y errores de formulario (P1)

- Validación en el navegador con mensajes en español junto a cada campo (requerido, formato, longitud, «desde ≤ hasta»).
- Los 422 de la API (`error.detalles[].campo`) se pintan en el campo correspondiente; los 409 en el aviso del formulario.

### F-05 — Vitrinas de componentes (P2)

- `src/pages/vitrina/{atomos,moleculas,organismos,plantillas}.html` muestran cada componente con su descripción y sus archivos.

## Aclaraciones (Clarifications)

### Sesión 2026-12-05

- P: ¿Cómo se abre el menú lateral? → R: Al presionar el título de la sección (no al pasar el mouse); presionarlo otra vez lo cierra. La sección de la pantalla actual empieza abierta.
- P: ¿Y si el usuario tiene pocas pantallas? → R: Con 10 enlaces visibles o menos el menú se muestra sin secciones (clase de estado `es-plano`). Las pantallas sin permiso no aparecen.
- P: ¿Dónde se cierra la sesión? → R: La barra superior solo muestra la foto (iniciales) de la cuenta; al presionarla se abre un menú pequeño con «Mi cuenta» («Mi perfil» para el cliente) y «Cerrar sesión». Se cierra con Escape o al hacer clic fuera.
- P: ¿Qué se muestra si el panel no carga? → R: Solo «No se pudo cargar el sistema · código …» con el código del motivo (p. ej. `HTTP 503 · BD_DESCONECTADA`, que se averigua con `GET /salud`).

## Historias agregadas (2026-12-05)

### F-06 — Navegar el menú y la cuenta (P2)

- **Dado** un usuario con más de 10 pantallas, **cuando** presiona el título de una sección, **entonces** se despliegan sus enlaces y al presionarlo de nuevo se pliegan.
- **Dado** un usuario con 10 pantallas o menos (p. ej. el cliente), **entonces** ve los enlaces sin títulos de sección.
- **Dado** cualquier sesión, **cuando** presiona su foto en la barra superior, **entonces** ve «Mi cuenta» y «Cerrar sesión»; Escape o un clic fuera lo cierran.

## Reglas de implementación (no negociables)

1. HTML5, CSS3 y JavaScript vanilla (módulos ES). Sin frameworks, librerías, npm ni bundlers.
2. Atomic Design: `src/atoms`, `src/molecules`, `src/organisms`, `src/templates`, `src/pages`; cada componente con su `.html` y su `.css`, y un `.js` solo si tiene comportamiento (sin código muerto).
3. El JS **no construye componentes**: solo clona `<template>` ya escritos o incluye parciales `.html` fijos.
4. El JS solo asigna `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `setCustomValidity` y `aria-*`. No escribe `innerHTML` armado, `style`, `className`, `dataset` ni atributos de validación.
5. Solo `src/services/*.js` llama a `fetch` (a través de `src/services/api.js`).
6. Solo la API propia; sin datos simulados.
7. El JWT nunca se escribe en el HTML ni en la consola.

## Cambios 2026-12-05 (ajustes del equipo)

### Menú lateral (`organisms/menu-lateral`)

Un clic en el título de la sección alterna la clase de estado `esta-abierto`; una lista plegada queda `visibility: hidden` para que el teclado no entre en ella. Con `LIMITE_PLANO = 10` enlaces visibles o menos, el menú agrega `es-plano` y oculta los títulos.

### Barra superior (`organisms/barra-superior`)

Botón de cuenta `[data-abrir-menu-usuario]` con las iniciales; menú `#menu-usuario` (`role="menu"`, `hidden`) con nombre, rol, «Mi cuenta» y «Cerrar sesión» (`POST /auth/logout`). `aria-expanded` refleja si está abierto.

### Plantilla panel (`templates/plantilla-panel`)

Si `montarPanel` no logra cargar la sesión o los parciales, muestra solo el código del fallo; con la BD caída el código sale de `GET /salud`.

Errores de la API que la pantalla muestra al usuario:

- `503` — `BD_DESCONECTADA` como código del fallo

## Escenarios de error que la interfaz cubre

Ver `docs/escenarios-error.md` (10 escenarios con la respuesta de la API y lo que ve la persona).
