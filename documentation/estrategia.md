# Estrategia de pruebas

## 1. Objetivo

Verificar que los flujos de compra y carrito de SauceDemo y el ciclo de vida de una reserva en Restful Booker funcionan según lo esperado, evaluar `GET /booking` bajo la carga definida y reportar los hallazgos con evidencia.

## 2. Alcance

**Incluido**
- UI (SauceDemo): login con `standard_user`, orden por precio, carrito, checkout y confirmación.
- API (Restful Booker): crear, consultar, actualizar y eliminar reservas, con casos negativos.
- Rendimiento: `GET /booking` con 10 usuarios virtuales, 30 s de ramp-up y 2 minutos de duración.
- Ejecución automática en CI ante `push` y `pull_request`.

**Excluido**
- Otros usuarios de SauceDemo, pruebas de seguridad, accesibilidad, compatibilidad móvil y comparación visual.
- Pruebas de estrés, picos o resistencia.

## 3. Tipos de prueba

| Tipo | Aplicación |
|---|---|
| Funcional (positivas y negativas) | UI y API |
| Reglas de negocio | Cálculo del total y selección de productos por precio |
| Contrato | Estructura y campos obligatorios de las respuestas de la API |
| Rendimiento (carga) | `GET /booking` |

## 4. Matriz de riesgos

| ID | Tipo | Riesgo | Prob. | Impacto | Nivel | Mitigación |
|---|---|---|---|---|---|---|
| R-01 | Producto | El orden o los precios fallan y se selecciona un producto equivocado | Media | Alto | **Alto** | Leer todos los precios, comprobar el orden ascendente, calcular mínimo y máximo y validar nombre y precio en el carrito |
| R-02 | Producto | El carrito o su contador no reflejan lo agregado o eliminado | Media | Alto | **Alto** | Assertions de contador (3 y luego 2) y de que el producto eliminado ya no aparece |
| R-03 | Producto | Una reserva no se crea o actualiza correctamente | Media | Alto | **Alto** | Tras POST y PUT, consultar con GET y comparar enviado con recibido; validar status y esquema |
| R-04 | Proyecto | El servicio público falla, va lento o sus datos cambian por terceros | Alta | Medio | **Alto** | Warm-up, timeouts adecuados y análisis antes de reportar; cada prueba crea y borra su reserva |
| R-05 | Producto | El total de la compra se calcula mal | Baja | Alto | Medio | Assertion en centavos: Subtotal + Impuesto = Total |
| R-06 | Producto | No se puede iniciar sesión o finalizar la compra | Baja | Alto | Medio | Assertions de llegada al catálogo y del mensaje de confirmación |
| R-07 | Producto | El checkout acepta datos obligatorios vacíos | Media | Medio | Medio | Continuar sin datos y validar el mensaje de error y que no se avance |
| R-08 | Producto | Una reserva eliminada sigue disponible o la API maneja mal los errores | Media | Medio | Medio | GET posterior al DELETE devuelve 404; casos negativos sin token y con ID inexistente |
| R-09 | Proyecto | Pruebas flaky (a veces pasan y a veces fallan) en el pipeline | Media | Medio | Medio | Auto-waiting sin sleeps, pruebas independientes y trazas para analizar cada fallo |
| R-10 | Producto | `GET /booking` no soporta la carga definida | Media | Medio | Medio | k6 con 10 usuarios virtuales y umbrales de P95 y % de errores (por definir) |

**Nivel:** Probabilidad × Impacto (Baja/Bajo=1, Media/Medio=2, Alta/Alto=3): 1–2 Bajo, 3–4 Medio, 6–9 Alto.
**Limitación:** pruebas de caja negra sobre servicios públicos compartidos, sin acceso a código, logs ni control de datos.

## 5. Priorización

| Prioridad | Criterio | Riesgos |
|---|---|---|
| P1 | Nivel Alto o impacto Alto: se automatiza siempre | R-01, R-02, R-03, R-04, R-05, R-06 |
| P2 | Resto de riesgos exigidos por los flujos y fases de la prueba | R-07, R-08, R-09, R-10 |

El impacto Alto se prioriza aunque la probabilidad sea baja: un cobro incorrecto o una compra que no se puede finalizar afectan directamente al negocio.

## 6. Herramientas

| Necesidad | Herramienta | Justificación |
|---|---|---|
| UI | Playwright + TypeScript | Auto-waiting, reportes y trazas; TypeScript detecta errores en el editor |
| API | Playwright `request` | Mismo proyecto, lenguaje y reporte que la UI |
| Rendimiento | k6 | Carga definida en código y métricas de latencia, throughput y errores |
| CI/CD | GitHub Actions | Integrado con el repositorio y con publicación de artefactos |

## 7. Estrategia de automatización

- **UI:** Page Object Model; locators con `data-test` cuando existan; selección de productos calculada por precio; dinero en centavos.
- **API:** `bookingid` dinámico; cada prueba crea sus datos y los elimina en un teardown, incluso si falla.
- **Independencia:** ninguna prueba depende del orden ni del resultado de otra.
- **Esperas:** auto-waiting y assertions; sin `waitForTimeout`.
- **Navegador:** Chromium, para obtener resultados rápidos; la compatibilidad entre navegadores no es un objetivo de esta prueba.
- **Rendimiento:** warm-up previo y ejecución de k6 separada de las pruebas funcionales.
- **Evidencia:** reportes publicados como artefactos del pipeline.

## 8. Criterios de entrada y salida

**Entrada**
- Requisitos y flujos definidos.
- SauceDemo y Restful Booker disponibles.
- Entorno configurado (Node 24, Playwright, k6) y casos de prueba diseñados.

**Salida**
- Casos P1 y P2 ejecutados.
- Cada fallo analizado y clasificado como defecto, problema del entorno o error de la prueba.
- Defectos documentados con severidad y evidencia.
- Resultados de rendimiento analizados y conclusión justificada.
- Pipeline con evidencia de una ejecución exitosa y una fallida.
