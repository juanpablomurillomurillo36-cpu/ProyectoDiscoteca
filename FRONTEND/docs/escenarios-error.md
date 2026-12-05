# Escenarios de error de la interfaz

Diez escenarios probados contra la API real (backend en `http://localhost:3000/api/v1`, datos de `npm run db:reset`) con un navegador automatizado (Microsoft Edge vía Playwright). Ninguno crea datos: todas las acciones son rechazadas. Cada uno tiene su captura en [`capturas/errores/`](capturas/errores/).

**Resultado de la última ejecución (2026-12-05, después de los ajustes del equipo): 10/10 correctos.**

| # | Escenario | Cómo se provoca | Respuesta de la API | Lo que ve la persona | Captura |
|---|---|---|---|---|---|
| 1 | Credenciales inválidas | Login con `admin` y una contraseña equivocada | `401` sin token | Aviso en el formulario: «Usuario o contraseña incorrectos». El token no se guarda. | [01](capturas/errores/01-credenciales-invalidas.png) |
| 2 | Página protegida sin sesión | Abrir `usuarios/usuarios.html` sin haber iniciado sesión | — (no se llama a la API) | Va al login con `?motivo=sesion&volver=/src/pages/usuarios/usuarios.html` y el aviso «Debe iniciar sesión para ver esa página.». Al entrar regresa a la página pedida. | [02](capturas/errores/02-ruta-protegida-sin-sesion.png) |
| 3 | Sesión vencida o token inválido | Token vencido/alterado en `sessionStorage` y abrir `proveedores.html` | `401` con token | Se borra la sesión y se va al login con «Su sesión expiró. Ingrese de nuevo para continuar.» | [03](capturas/errores/03-sesion-vencida.png) |
| 4 | Rol sin permiso | Usuario `cliente` abre `roles/roles.html` | Permisos de `GET /auth/sesion` (la API respondería `403`) | Pantalla «Acceso denegado» con la página que intentó abrir y un enlace a su inicio. El menú nunca mostró esa opción. | [04](capturas/errores/04-sin-permiso-403.png) |
| 5 | Campos obligatorios vacíos | «Nuevo rol» → Guardar sin escribir nada | — (validación en el navegador) | «Este campo es obligatorio.» junto a cada campo; foco en el primero con error. | [05](capturas/errores/05-campos-obligatorios.png) |
| 6 | Registro duplicado | Nuevo rol con el nombre «Administrador» y un permiso marcado | `409 CONFLICTO` | Aviso del formulario: «Ya existe un rol con ese nombre». El diálogo queda abierto con lo escrito. | [06](capturas/errores/06-duplicado-409.png) |
| 7 | Validación del servidor por campo | Plantilla con `{{apodo}}` en el mensaje | `422 VALIDACION` con `detalles[{campo:"cuerpo"}]` | Aviso general arriba y, bajo «Mensaje», «Variables no permitidas: {{apodo}}. Use: {{nombre}}, …». | [07](capturas/errores/07-validacion-servidor-422.png) |
| 8 | Rango de fechas inválido | Reporte de proveedores con «desde» posterior a «hasta» | — (se valida antes de consultar) | «La fecha inicial no puede ser posterior a la final.» junto al filtro. | [08](capturas/errores/08-rango-fechas-invalido.png) |
| 9 | Registro inexistente | `proveedor-detalle.html?id=999999` | `404 NO_ENCONTRADO` | Bloque de error de la página: «No existe un proveedor con id 999999.» | [09](capturas/errores/09-registro-inexistente-404.png) |
| 10 | API apagada o sin red | Petición a `/proveedores` rechazada por la red | — (`fetch` falla) | Bloque de error: «No se pudo conectar con el servidor. Verifique su conexión o que la API esté encendida.» con botón «Reintentar». | [10](capturas/errores/10-api-sin-conexion.png) |

## Otros errores que la interfaz maneja

Probados durante la implementación de cada módulo (ver la spec de interfaz de cada uno en `specs/`):

- **Tiempo agotado**: si la API no responde en `TIEMPO_ESPERA_MS` (15 s), «El servidor tardó demasiado en responder.».
- **Error interno (`500`)**: «Ocurrió un error en el servidor. Intente de nuevo en unos minutos.» (nunca se muestra el detalle técnico).
- **Telegram (`502`/`503`/`504`)**: mensaje del servicio externo en «Administración del bot» y en el envío de pruebas.
- **Reglas de negocio (`409`)**: puntos insuficientes al canjear, espacio ocupado al reservar (con espacios sugeridos), transición de estado no permitida, existencia insuficiente al entregar un pedido, regla de puntos activa repetida.
- **Enlaces de correo vencidos**: restablecer contraseña y darse de baja muestran «El enlace expiró o ya fue usado» / «El enlace de baja no es valido».

## Dónde está el manejo

- `src/services/api.js`: traduce cada respuesta a `ErrorApi` (estado, código, mensaje, detalles), atiende el `401` con token y el tiempo agotado.
- `src/organisms/formulario/formulario.js`: `mostrarErroresApi` pinta `detalles[].campo` junto a cada campo y el mensaje general en el aviso.
- `src/molecules/estado-carga/estado-carga.js`: bloques de carga, vacío y error con «Reintentar».
- `src/templates/plantilla-panel/plantilla-panel.js`: sesión, permisos de la página y «Acceso denegado».
