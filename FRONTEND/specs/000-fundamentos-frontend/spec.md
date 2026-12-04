# Especificación de interfaz: Fundamentos del frontend

**Rama**: `000-fundamentos-frontend` · **Creada**: 2026-12-04 · **Estado**: Implementada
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

## Reglas de implementación (no negociables)

1. HTML5, CSS3 y JavaScript vanilla (módulos ES). Sin frameworks, librerías, npm ni bundlers.
2. Atomic Design: `src/atoms`, `src/molecules`, `src/organisms`, `src/templates`, `src/pages`; cada componente con su `.html` y su `.css`, y un `.js` solo si tiene comportamiento (sin código muerto).
3. El JS **no construye componentes**: solo clona `<template>` ya escritos o incluye parciales `.html` fijos.
4. El JS solo asigna `textContent`, `value`, `src`, `href`, clases de estado, `hidden`, `disabled`, `checked`, `setCustomValidity` y `aria-*`. No escribe `innerHTML` armado, `style`, `className`, `dataset` ni atributos de validación.
5. Solo `src/services/*.js` llama a `fetch` (a través de `src/services/api.js`).
6. Solo la API propia; sin datos simulados.
7. El JWT nunca se escribe en el HTML ni en la consola.

## Escenarios de error que la interfaz cubre

Ver `docs/escenarios-error.md` (10 escenarios con la respuesta de la API y lo que ve la persona).
