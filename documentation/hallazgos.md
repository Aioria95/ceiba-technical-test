# Reporte de hallazgos

Defectos encontrados al ejecutar las pruebas manuales de [casos-de-prueba.md](casos-de-prueba.md) y una exploración de la web y la API.

## Resumen

| ID | Título | Capa | Severidad | Caso relacionado |
|---|---|---|---|---|
| [H-01](#h-01) | Se puede completar una compra con el carrito vacío | UI | Alta | Exploración |
| [H-02](#h-02) | La API acepta datos inválidos y los guarda alterados | API | Alta | CP-12, CP-16, CP-17 |
| [H-03](#h-03) | El filtro por fechas no cumple la documentación | API | Alta | Exploración |
| [H-04](#h-04) | La API responde `500` sin explicar qué dato es inválido | API | Media | CP-11 |
| [H-05](#h-05) | "Item total" se muestra con muchos decimales | UI | Media | Exploración |
| [H-06](#h-06) | El checkout acepta campos que solo contienen espacios | UI | Media | CP-15 |
| [H-07](#h-07) | "Reset App State" no restablece los botones del catálogo | UI | Media | Exploración |
| [H-08](#h-08) | El mensaje no indica que la sesión venció | UI | Baja | Exploración |

## Criterio de severidad

| Severidad | Criterio |
|---|---|
| Crítica | Impide un flujo principal o expone datos |
| Alta | Resultado incorrecto que afecta al negocio o a la integridad de los datos |
| Media | Comportamiento incorrecto que confunde o tiene alternativa |
| Baja | Claridad, estética o estándar |

No se encontraron defectos críticos.

## Ambiente

Aplica a todos los hallazgos, ejecutados el 2026-11-30.

| Elemento | Valor |
|---|---|
| UI | https://www.saucedemo.com, usuario `standard_user` |
| API | https://restful-booker.herokuapp.com |
| Navegador | Chromium 159.0.8154.6, ventana de 1280 x 720 |
| Herramientas | Playwright 1.65.1, Node.js 24.22.3 |
| Sistema operativo | Windows 11 |

En las peticiones a la API se usan las cabeceras `Content-Type: application/json` y `Accept: application/json`. Ambos servicios son públicos de demostración: algunos comportamientos podrían ser intencionales.

---

<a id="h-01"></a>

## H-01. Se puede completar una compra con el carrito vacío

**Severidad:** Alta. El sistema confirma un pedido que no tiene productos.

**Descripción:** el botón "Checkout" está disponible sin productos y el proceso llega hasta la confirmación con total $0.

**Pasos para reproducir:**
1. Iniciar sesión con `standard_user`.
2. Agregar un producto y abrir el carrito.
3. Pulsar "Remove" hasta dejar el carrito vacío.
4. Pulsar "Checkout", llenar nombre, apellido y código postal, y pulsar "Continue".
5. Pulsar "Finish".

**Resultado esperado:** no se puede continuar con el carrito vacío y se informa que no hay productos.

**Resultado actual:** el resumen muestra `Item total: $0` y `Total: $0.00`, y al finalizar aparece "Thank you for your order!".

**Evidencia:**

![Confirmación de compra sin productos](evidencias/hallazgos/H-01-compra-con-carrito-vacio.png)

**Ambiente:** UI, según la tabla de ambiente.

---

<a id="h-02"></a>

## H-02. La API acepta datos inválidos y los guarda alterados

**Severidad:** Alta. Quedan reservas con datos falsos o perdidos y el cliente recibe `200`, como si todo estuviera bien.

**Descripción:** `POST /booking` no valida tipos ni reglas de las fechas y el precio, aunque la documentación (`/apidoc`) define `totalprice` como número, `depositpaid` como booleano y las fechas como fecha. `PUT` y `PATCH` presentan el mismo problema en parte: `PUT` acepta un precio negativo y `PATCH` permite guardar un número como `firstname`.

**Pasos para reproducir:**
1. Enviar `POST /booking` con una reserva válida, cambiando un solo dato según la tabla.
2. Revisar el código de estado y los datos devueltos.

**Resultado esperado:** error `4xx` que indique el dato inválido, y no se crea la reserva.

**Resultado actual:** responde `200` y crea la reserva.

| Dato enviado | Dato guardado |
|---|---|
| `totalprice: -500` | `-500` |
| `totalprice: "abc"` | `null` |
| `totalprice: 99.99` | `99` (se pierden los decimales) |
| `depositpaid: "false"` | `true` (lo contrario) |
| `checkin: "manana"` | `"0NaN-aN-aN"` |
| `checkout` anterior a `checkin` | Se guarda igual |

**Evidencia:** [peticiones y respuestas](evidencias/hallazgos/H-02-datos-invalidos.md).

**Ambiente:** API, según la tabla de ambiente.

---

<a id="h-03"></a>

## H-03. El filtro por fechas no cumple la documentación

**Severidad:** Alta. Una búsqueda de reservas omite resultados que debería mostrar y muestra otros que no corresponden.

**Descripción:** la documentación indica que `checkin` y `checkout` devuelven las reservas con fecha **mayor o igual** a la enviada. La respuesta no sigue esa regla.

**Pasos para reproducir:**
1. Crear una reserva con un apellido propio (por ejemplo, con el prefijo `cei-`), entrada `2026-12-10` y salida `2026-12-15`.
2. Consultar `GET /booking?lastname={apellido}&checkin=2026-12-10`.
3. Consultar `GET /booking?lastname={apellido}&checkout=2026-12-14`.
4. Consultar `GET /booking?lastname={apellido}&checkout=2026-12-16`.

**Resultado esperado y actual:**

| Filtro | Esperado según la documentación | Actual |
|---|---|---|
| `checkin=2026-12-09` | Incluye la reserva | La incluye (correcto) |
| `checkin=2026-12-10` | Incluye la reserva | Lista vacía |
| `checkout=2026-12-14` | Incluye la reserva | Lista vacía |
| `checkout=2026-12-16` | No incluye la reserva | La incluye |

Por lo observado, `checkin` excluye la fecha igual y `checkout` funciona como "menor o igual".

**Evidencia:** [peticiones y respuestas](evidencias/hallazgos/H-03-filtro-fechas.md).

**Ambiente:** API, según la tabla de ambiente.

---

<a id="h-04"></a>

## H-04. La API responde `500` sin explicar qué dato es inválido

**Severidad:** Media. La petición se rechaza, pero quien consume la API no sabe qué corregir y el error parece una falla del servidor.

**Descripción:** ante errores del cliente, la API responde `500` con el texto `Internal Server Error`.

**Pasos para reproducir:** enviar cualquiera de estas peticiones:
1. `POST /booking` con `firstname: 123`.
2. `POST /booking` sin `lastname`.
3. `POST /booking` con el cuerpo `{}`.
4. `GET /booking?checkin=abc`.

**Resultado esperado:** código `400` y un mensaje que identifique el campo, por ejemplo `firstname debe ser texto`.

**Resultado actual:** `500 Internal Server Error` sin detalle. Además es inconsistente: `PUT` sin `lastname` responde `400 Bad Request`, también sin detalle.

**Evidencia:** [peticiones y respuestas](evidencias/hallazgos/H-04-errores-sin-detalle.md).

**Ambiente:** API, según la tabla de ambiente.

---

<a id="h-05"></a>

## H-05. "Item total" se muestra con muchos decimales

**Severidad:** Media. Se ve en la pantalla de pago y resta confianza; el impuesto y el total se muestran bien.

**Descripción:** en algunas combinaciones de productos, el subtotal muestra el residuo de sumar números decimales sin redondear.

**Pasos para reproducir:**
1. Iniciar sesión con `standard_user`.
2. Agregar solo "Sauce Labs Fleece Jacket" ($49.99) y "Sauce Labs Onesie" ($7.99).
3. Completar el checkout hasta el resumen.

**Resultado esperado:** `Item total: $57.98`.

**Resultado actual:** `Item total: $57.980000000000004`.

Se reprodujo en 6 combinaciones del catálogo.

**Evidencia:**

![Subtotal con muchos decimales](evidencias/hallazgos/H-05-item-total-decimales.png)

**Ambiente:** UI, según la tabla de ambiente.

---

<a id="h-06"></a>

## H-06. El checkout acepta campos que solo contienen espacios

**Severidad:** Media. Se puede registrar un pedido sin datos reales del comprador, aunque los tres campos son obligatorios.

**Descripción:** la validación detecta un campo vacío, pero no uno lleno solo con espacios.

**Pasos para reproducir:**
1. Iniciar sesión, agregar un producto y llegar al formulario de checkout.
2. Escribir varios espacios en nombre, apellido y código postal.
3. Pulsar "Continue".

**Resultado esperado:** error de campo obligatorio, igual que con el campo vacío.

**Resultado actual:** avanza al resumen de la compra.

**Evidencia:**

![Formulario lleno solo con espacios](evidencias/hallazgos/H-06-formulario-con-espacios.png)

![El proceso avanza al resumen](evidencias/hallazgos/H-06-avanza-al-resumen.png)

**Ambiente:** UI, según la tabla de ambiente.

---

<a id="h-07"></a>

## H-07. "Reset App State" no restablece los botones del catálogo

**Severidad:** Media. La pantalla indica que el producto sigue en el carrito cuando ya no está.

**Descripción:** la opción vacía el carrito, pero el botón del producto agregado sigue mostrando "Remove".

**Pasos para reproducir:**
1. Iniciar sesión con `standard_user`.
2. Agregar un producto desde el catálogo.
3. Abrir el menú y pulsar "Reset App State".
4. Cerrar el menú.

**Resultado esperado:** el contador desaparece y todos los botones muestran "Add to cart".

**Resultado actual:** el contador desaparece, pero el producto sigue con "Remove".

**Evidencia:**

![Carrito vacío con un botón Remove](evidencias/hallazgos/H-07-reset-app-state.png)

**Ambiente:** UI, según la tabla de ambiente.

---

<a id="h-08"></a>

## H-08. El mensaje no indica que la sesión venció

**Severidad:** Baja. La protección funciona; el problema es la claridad del mensaje.

**Descripción:** la sesión dura 10 minutos. Al vencer, se muestra un mensaje con la ruta técnica de la página y sin explicar qué pasó.

**Pasos para reproducir:**
1. Iniciar sesión con `standard_user`.
2. Esperar más de 10 minutos (o eliminar la cookie `session-username` en las herramientas del navegador).
3. Pulsar el ícono del carrito.

**Resultado esperado:** un mensaje comprensible, por ejemplo "Tu sesión venció. Inicia sesión de nuevo".

**Resultado actual:** `Epic sadface: You can only access '/cart.html' when you are logged in.`

**Evidencia** (vencimiento simulado eliminando la cookie):

![Mensaje con la ruta de la página](evidencias/hallazgos/H-08-sesion-vencida.png)

**Ambiente:** UI, según la tabla de ambiente.

---

## Mejoras y observaciones (no son defectos)

No contradicen un requisito ni la documentación, pero conviene revisarlas.

| Tema | Observación | Propuesta |
|---|---|---|
| Autenticación | `PUT`, `PATCH` y `DELETE` exigen token; crear y consultar reservas no, y la documentación no lo pide | Confirmar si es intencional; consultar reservas expone nombres de huéspedes |
| Formato del checkout | Sin límite de longitud; acepta símbolos y letras en el código postal | Definir reglas por campo que sigan aceptando tildes y apóstrofos |
| Códigos de estado | Credenciales incorrectas responden `200`; eliminar responde `201`; eliminar una reserva inexistente, `405` | Usar `401`, `204` y `404` |
| Contenido del catálogo | Nombres y descripciones con texto que parece código, como `carry.allTheThings()` | Confirmar si es intencional |
| Volumen de respuesta | `GET /booking` devuelve todos los ids sin paginación (ver [rendimiento](rendimiento.md)) | Paginar si el volumen crece |

## Rendimiento

No se encontraron defectos con la carga definida: los umbrales se cumplieron ([análisis](rendimiento.md)).

## Comportamientos correctos verificados

- Las páginas internas no se abren sin sesión, tampoco con el botón "atrás" después de cerrar sesión.
- Actualizar o eliminar sin token responde `403`.
- Un JSON mal formado responde `400` y una reserva inexistente `404`.
- El catálogo no tiene desborde horizontal en un ancho de 360 px.

## Fuera del alcance

No se probaron los demás usuarios de SauceDemo ni las variantes de carga del menú "Dynamic Catalog" (Lazy Load, Spinner, Slider).
