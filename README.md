# Prueba técnica de QA

## Descripción del proyecto

Solución de aseguramiento de calidad que reúne en un solo repositorio:

- Automatización UI sobre [SauceDemo](https://www.saucedemo.com).
- Pruebas de API y de rendimiento sobre [Restful Booker](https://restful-booker.herokuapp.com).
- Ejecución automática en un pipeline CI/CD.

## Documentación

| Documento | Contenido |
|---|---|
| [Estrategia de pruebas](documentation/estrategia.md) | Alcance, riesgos, priorización y criterios |
| [Casos de prueba](documentation/casos-de-prueba.md) | Casos, datos y resultados manuales |
| [Rendimiento](documentation/rendimiento.md) | Configuración, métricas y análisis de k6 |
| [Hallazgos](documentation/hallazgos.md) | Defectos con severidad y evidencia |
| [Conclusiones](documentation/conclusiones.md) | Riesgo principal, regresión y mejoras |
| [Evidencias del pipeline](documentation/evidencias/pipeline/) | Ejecución exitosa y fallida |

## Herramientas utilizadas

| Necesidad | Herramienta | Justificación |
|---|---|---|
| UI | Playwright + TypeScript | Espera automáticamente a los elementos (sin sleeps), genera reportes y trazas; TypeScript detecta errores en el editor |
| API | Playwright `request` | Permite usar el mismo proyecto, lenguaje y reporte que la UI, sin añadir otra librería |
| Rendimiento | k6 | Define usuarios virtuales, ramp-up y duración en código, y entrega promedio, P90, P95, throughput y errores |
| CI/CD | GitHub Actions | Se integra con el repositorio, se activa con `push` y `pull_request`, y publica artefactos |

## Requisitos

- Node.js 24
- npm
- Git
- k6 (para las pruebas de rendimiento; versión usada en local: 2.4.0)

## Instalación

```bash
git clone https://github.com/Aioria95/ceiba-technical-test.git
cd ceiba-technical-test
npm ci                          # instala las versiones exactas de package-lock.json
npx playwright install chromium # navegador que usan las pruebas UI
```

En Linux puede ser necesario añadir `--with-deps` al último comando para instalar librerías del sistema.

## Configuración

La configuración de Playwright está en `playwright.config.ts`:

- Project `ui-chromium`: pruebas de `ui/tests` sobre `https://www.saucedemo.com`. Firefox y WebKit están comentados en el bloque `projects`.
- Locators: `getByTestId` busca el atributo `data-test`.
- Project `api`: pruebas de `api/tests` sobre `https://restful-booker.herokuapp.com`.
- Tiempo máximo por respuesta de API: 3 segundos (`api/data/limits.ts`).
- Reintentos: 1 en CI y 0 en local.

## Ejecución

### UI

| Archivo | Flujo |
|---|---|
| `ui/tests/purchase.spec.ts` | Ordena por precio, compra el producto más barato y el más caro, valida Subtotal + Impuesto = Total y la confirmación |
| `ui/tests/cart.spec.ts` | Agrega 3 productos, elimina el más caro, valida el contador y el error al continuar sin datos |

```bash
npx playwright test                       # todas las pruebas
npx playwright test --project=ui-chromium # solo UI
npx playwright test --headed              # mostrando el navegador
```

### API

```bash
npx playwright test --project=api
```

| Archivo | Contenido |
|---|---|
| `api/tests/booking-lifecycle.spec.ts` | Crear, consultar, actualizar y eliminar una reserva |
| `api/tests/booking-errors.spec.ts` | Reserva inexistente, actualizar y eliminar sin token |

Cada prueba crea sus datos y una fixture los elimina al terminar, aunque la prueba falle.

### Performance

```bash
k6 run performance/booking-list.js
```

Carga: warm-up, ramp-up de 30 s hasta 10 usuarios virtuales y 2 minutos sostenidos. Umbrales: P95 < 2 s, errores < 1 % y verificaciones > 99 %. Análisis en [documentation/rendimiento.md](documentation/rendimiento.md). Se ejecuta de forma local, no en el pipeline.

### Pipeline

El workflow `.github/workflows/playwright.yml` se activa con `push` y `pull_request` sobre `main` o `master`. Ejecuta las pruebas de Playwright y publica el reporte HTML como artefacto `playwright-report`.

## Generación de reportes

### UI y API (Playwright)

Cada prueba se muestra en la consola con su proyecto y resultado. Además, se genera un reporte HTML en `reports/html/`:

```bash
npx playwright show-report reports/html
```

El reporte de cada ejecución del pipeline se descarga desde GitHub: **Actions** → elegir la ejecución → **Artifacts** → `playwright-report`. Requiere sesión iniciada; se descomprime y se abre `index.html`. Se conserva 30 días.

### Rendimiento (k6)

Los resultados de la ejecución analizada están en [documentation/performance-results/](documentation/performance-results/). Para generar un reporte nuevo (la carpeta `reports/` debe existir):

```bash
k6 run --out web-dashboard=export=reports/k6-reporte.html --summary-export=reports/k6-resumen.json performance/booking-list.js
```

## Resultados

| Suite | Resultado |
|---|---|
| UI | 2 de 2 pruebas correctas |
| API | 4 de 4 pruebas correctas |
| Rendimiento | P95 de 218 ms, 0 % de errores, 7,34 peticiones/s: soporta la carga definida ([detalle](documentation/rendimiento.md)) |
| Hallazgos | 8 defectos: 3 de severidad alta, 4 media y 1 baja ([reporte](documentation/hallazgos.md)) |

Evidencia de una ejecución local de UI y API (la del pipeline está en [evidencias/pipeline](documentation/evidencias/pipeline/)):

![Reporte de Playwright con 6 pruebas aprobadas](documentation/evidencias/ejecucion/reporte-ui-api.png)

## Decisiones técnicas relevantes

| Decisión | Motivo |
|---|---|
| UI y API en el mismo proyecto de Playwright | El enunciado pide un único repositorio; así se comparten configuración, lenguaje y reporte |
| k6 para rendimiento | Playwright está orientado a pruebas funcionales, no a generar carga |
| Node 24 en local y en el pipeline | Usar la misma versión mayor evita diferencias de comportamiento entre entornos |
| `@types/node` en la versión 24 | El editor solo sugiere funciones que existen en la versión de Node utilizada |
| `main` como rama principal | Es la convención habitual en GitHub |
| Ejecución solo en Chromium | Resultados rápidos; la compatibilidad entre navegadores no es un objetivo de esta prueba |
| 1 reintento en CI | Distingue fallos intermitentes (quedan marcados como flaky) sin ocultarlos con varios intentos |
| Una carpeta por suite (`ui/`, `api/`, `performance/`), sin `pipeline/` | Cada suite se mantiene y ejecuta por separado; GitHub exige el workflow en `.github/workflows/` |
| Page Object Model en UI | Concentra los locators de cada pantalla en un solo lugar; es suficiente para el tamaño de la solución |
| Locators por `data-test` | Son atributos pensados para pruebas: no cambian con el diseño ni con los textos |
| Dinero en centavos (enteros) | Evita errores de redondeo con decimales al sumar |
| Zod para validar esquemas | El esquema se escribe en el mismo lenguaje que las pruebas, es corto y legible; se comparó con Ajv |
| Nombres de reserva con Faker y prefijo `cei-` | Datos legibles en las evidencias y fáciles de reconocer en un servicio compartido; las pruebas identifican cada reserva por su `bookingid` |
| Limpieza en una fixture | Se ejecuta aunque la prueba falle y no deja datos en el servicio compartido |
| Límite de 3 s por respuesta de API | El enunciado no fija uno; es amplio por ser un servicio público y el rendimiento se mide con k6 |
| 2 minutos de carga además del ramp-up | El enunciado no lo aclara; así se miden 2 minutos completos con los 10 usuarios |
| `sleep(1)` solo en k6 | Simula la pausa del usuario; no se usa para esperar elementos |
| Reportes en `reports/` | Un solo lugar para los resultados generados, fuera de Git |
| Reporte de Playwright como artefacto (30 días), no en el repositorio | Mantiene limpio el repositorio; el reporte se consulta poco después de cada ejecución y queda una captura como evidencia |
