# Escenarios y casos de prueba

Los riesgos (R-xx) y la regla de priorización están en [estrategia.md](estrategia.md). Los resultados esperados son los definidos antes de ejecutar.

## 1. Casos

### UI (SauceDemo)

| ID | Caso | Tipo | Resultado esperado | Riesgo | Prioridad | ¿Automatizar? |
|---|---|---|---|---|---|---|
| CP-01 | Comprar el producto más barato y el más caro | Positivo, negocio | Subtotal + Impuesto = Total y confirmación de la compra | R-05, R-06 | P1 | Sí |
| CP-02 | Ordenar por precio ascendente y seleccionar por precio | Funcional, negocio | Lista ordenada y productos correctos en el carrito | R-01 | P1 | Sí |
| CP-03 | Agregar 3 productos y eliminar el más caro | Positivo, funcional | Contador en 3 y luego en 2; el eliminado no aparece | R-02 | P1 | Sí |
| CP-04 | Continuar el checkout con todos los campos vacíos | Negativo | Mensaje de error y no avanza | R-07 | P2 | Sí |
| CP-05 | Omitir un campo a la vez en el checkout | Negativo | Error del campo omitido | R-07 | P2 | No |
| CP-06 | Iniciar sesión con contraseña incorrecta | Negativo | Mensaje de error y no ingresa | R-06 | P2 | No |
| CP-14 | Checkout con tildes, ñ, apóstrofos y nombres muy largos | Datos de prueba | Se aceptan y la compra puede continuar | R-07 | P2 | No |
| CP-15 | Checkout con campos que solo contienen espacios | Datos de prueba, negativo | Se tratan como vacíos y muestra error | R-07 | P2 | No |

### API (Restful Booker)

| ID | Caso | Tipo | Resultado esperado | Riesgo | Prioridad | ¿Automatizar? |
|---|---|---|---|---|---|---|
| CP-07 | Crear, consultar, actualizar y eliminar una reserva | Positivo, funcional | Los datos coinciden en cada paso y al final la reserva no existe | R-03, R-08 | P1 | Sí |
| CP-08 | Consultar una reserva inexistente | Negativo | 404 | R-08 | P2 | Sí |
| CP-09 | Actualizar sin token | Negativo | Rechazo y datos sin cambios | R-08 | P2 | Sí |
| CP-10 | Eliminar sin token | Negativo | Rechazo y la reserva sigue existiendo | R-08 | P2 | Sí |
| CP-11 | Crear sin campos obligatorios | Negativo | Error de cliente (4xx) | R-03 | P2 | No |
| CP-12 | Crear con fecha de salida anterior a la de entrada | Negativo, negocio | Rechazo | R-03 | P2 | No |
| CP-16 | Crear con precio negativo | Datos de prueba, negocio | Rechazo | R-03 | P2 | No |
| CP-17 | Crear con tipos de dato incorrectos (texto en `totalprice`, formato de fecha inválido) | Datos de prueba, negativo | Error de cliente (4xx) y no se guardan datos alterados | R-03 | P2 | No |

### Rendimiento

| ID | Caso | Tipo | Resultado esperado | Riesgo | Prioridad | ¿Automatizar? |
|---|---|---|---|---|---|---|
| CP-13 | `GET /booking` con 10 usuarios virtuales, 30 s de ramp-up y 2 min | Rendimiento | P95 < 2 s y errores < 1 % | R-10 | P2 | Sí, con k6 |

## 2. Datos de prueba

| Dato | Válido | Inválido o límite | Casos |
|---|---|---|---|
| Credenciales | `standard_user` / `secret_sauce` | Contraseña incorrecta | CP-01 a CP-06, CP-14, CP-15 |
| Comprador | Nombre, apellido y código postal ficticios | Vacíos, solo espacios, caracteres especiales, texto muy largo | CP-01, CP-04, CP-05, CP-14, CP-15 |
| Productos | Seleccionados en ejecución según su precio | — | CP-01 a CP-03 |
| Reserva | Nombre y apellido al azar con prefijo `cei-`, precio entero positivo, fechas coherentes | Campos ausentes, precio negativo, tipos incorrectos, fechas invertidas | CP-07, CP-11, CP-12, CP-16, CP-17 |
| Token | Generado antes de actualizar o eliminar | Sin token | CP-07, CP-09, CP-10 |

Cada prueba crea sus propias reservas y las elimina al terminar. No se usan datos personales reales.

## 3. Priorización para automatizar

Se automatizan:
1. Los flujos exigidos por la prueba (CP-01 a CP-04, CP-07 y CP-13).
2. Los casos P1, que cubren los riesgos de mayor nivel o impacto.
3. Los negativos que protegen los datos (CP-08 a CP-10).

CP-01 y CP-02 se automatizan en una sola prueba (Flujo 1).

### Decisiones discutibles

| Casos | Decisión | Motivo | Cuándo se cambiaría |
|---|---|---|---|
| CP-05 | No automatizar | Repite el mecanismo de validación que ya cubre CP-04 | Si cada campo tuviera reglas propias o hubiera regresiones |
| CP-06 | No automatizar y dejar en P2, aunque R-06 tiene impacto Alto | R-06 ya se cubre con CP-01; el login fallido no es parte de los flujos pedidos | Si el login fuera propio del equipo o cambiara con frecuencia |
| CP-11, CP-12, CP-16, CP-17 | Probar manualmente | No está confirmado cómo responde la API; primero se exploran y, si hay defectos, se reportan como hallazgos | Cuando exista un contrato claro o se corrijan los defectos |
| CP-14, CP-15 | Probar manualmente | Son exploratorios y no hay reglas de negocio documentadas para los campos | Si se definen reglas de formato y longitud |

## 4. Resultados de las pruebas manuales

Ejecutadas el 2026-11-30 con scripts exploratorios que no forman parte de la suite. Los defectos están en [hallazgos.md](hallazgos.md).

| Caso | Resultado | Obtenido | Hallazgo |
|---|---|---|---|
| CP-05 | Pasa | Cada campo omitido muestra su error y no avanza | — |
| CP-06 | Pasa | Muestra error y no ingresa | — |
| CP-11 | Falla | Sin un campo obligatorio responde `500`; sin `additionalneeds` responde `200` | H-04 |
| CP-12 | Falla | Acepta la salida anterior a la entrada | H-02 |
| CP-14 | Pasa | Acepta tildes, ñ, apóstrofo y 3000 caracteres | — |
| CP-15 | Falla | Avanza con campos que solo tienen espacios | H-06 |
| CP-16 | Falla | Acepta precio negativo | H-02 |
| CP-17 | Falla | Acepta tipos incorrectos y altera lo guardado | H-02 |
