# Feedback y conclusiones

## Síntesis

Los flujos automatizados de compra, carrito y ciclo de reserva funcionan, y `GET /booking` soporta la carga definida. La exploración y las pruebas manuales dejaron [8 defectos](hallazgos.md), concentrados en la falta de validación de datos.

## 1. ¿Cuál fue el principal riesgo identificado?

**La integridad de los datos de las reservas** (riesgo R-03 de la [estrategia](estrategia.md)). La API acepta datos inválidos, los guarda alterados y responde `200` ([H-02](hallazgos.md#h-02)): un `depositpaid: "false"` queda como `true` y un precio en texto queda vacío.

Es el más grave porque no se nota: quien envía la petición recibe una respuesta de éxito, y el error aparecería después, en un cobro o en una reserva.

## 2. ¿Qué pruebas son prioritarias para una regresión?

| Orden | Prueba | Motivo |
|---|---|---|
| 1 | Compra con validación de totales (CP-01, CP-02) | Es el flujo que genera ingresos |
| 2 | Crear, consultar, actualizar y eliminar una reserva (CP-07) | Es la operación central de la API |
| 3 | Carrito: agregar y eliminar (CP-03) | Un error cambia lo que la persona compra |
| 4 | Operaciones sin token (CP-09, CP-10) | Protegen los datos frente a cambios no autorizados |
| 5 | Checkout sin datos y reserva inexistente (CP-04, CP-08) | Validan el manejo de errores |

Como la suite es pequeña, hoy se ejecuta completa en cada `push` y `pull_request`. La carga (CP-13) conviene ejecutarla antes de una entrega o cuando cambie el endpoint.

## 3. ¿Qué pruebas adicionales automatizaría?

| Prueba | Cubre |
|---|---|
| Datos inválidos en la API, con una tabla de casos | H-02 y H-04 |
| Filtros por fecha, incluyendo la fecha límite | H-03 |
| No permitir el checkout con el carrito vacío | H-01 |
| Formato del subtotal con dos decimales | H-05 |
| Campos con solo espacios y "Reset App State" | H-06 y H-07 |
| Login fallido y usuario bloqueado | CP-06 |
| Actualización parcial con `PATCH` | Operación que hoy no está cubierta |

Las pruebas de defectos conocidos se marcarían como fallo esperado (`test.fail()` en Playwright), con el ID del hallazgo: el pipeline sigue siendo útil y avisa cuando el defecto se corrija.

## 4. ¿Qué oportunidades de mejora hay en la solución desarrollada?

| Mejora | Beneficio |
|---|---|
| Ejecutar k6 en el pipeline, en un trabajo manual o programado | Detectar degradaciones sin depender de una ejecución local |
| Revisar los tipos de TypeScript en el pipeline | Playwright ejecuta las pruebas sin comprobar los tipos |
| Actualizar las versiones de las acciones de GitHub | Eliminar la advertencia de Node 20 obsoleto |
| Reutilizar la sesión iniciada en las pruebas UI | Menos pasos repetidos cuando la suite crezca |
| Configurar URL y credenciales por variables de entorno | Ejecutar la misma suite en distintos ambientes |
| Ejecutar también en Firefox y WebKit | Detectar problemas de compatibilidad |

## 5. Si fuera un proyecto real, ¿qué mejoraría de la estrategia?

- **Requisitos con criterios de aceptación**, acordados antes de probar. Aquí varios comportamientos quedaron como observación porque nada los definía.
- **Ambiente y datos propios**, en lugar de servicios públicos compartidos, con acceso a logs para encontrar la causa de un `500`.
- **Contrato de la API** (por ejemplo, OpenAPI) y pruebas que lo comprueben.
- **Repartir las pruebas por niveles** con el equipo de desarrollo: unitarias e integración para las validaciones, y pocas de UI para los flujos principales.
- **Suites por momento:** una corta en cada `pull_request` y la regresión completa antes de desplegar.
- **Rendimiento con objetivos del negocio** y volúmenes reales, incluyendo estrés y resistencia.
- **Seguridad y accesibilidad**, que aquí quedaron fuera del alcance.
- **Seguimiento de defectos** en una herramienta, con prioridad, responsable y verificación de la corrección.
