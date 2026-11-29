# Prueba técnica de QA

## Descripción del proyecto

Solución de aseguramiento de calidad que reúne en un solo repositorio:

- Automatización UI sobre [SauceDemo](https://www.saucedemo.com).
- Pruebas de API y de rendimiento sobre [Restful Booker](https://restful-booker.herokuapp.com).
- Ejecución automática en un pipeline CI/CD.

> **Estado:** en construcción. El proyecto está inicializado y están definidos la [estrategia](documentation/estrategia.md) y los [casos de prueba](documentation/casos-de-prueba.md); los dos flujos de UI están implementados; faltan API y rendimiento.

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
npm ci
npx playwright install
```

## Configuración

La configuración de Playwright está en `playwright.config.ts`:

- Project `ui-chromium`: pruebas de `ui/tests` sobre `https://www.saucedemo.com`. Firefox y WebKit están comentados en el bloque `projects`.
- Locators: `getByTestId` busca el atributo `data-test`.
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

Pendiente.

### Performance

Pendiente.

### Pipeline

El workflow `.github/workflows/playwright.yml` se activa con `push` y `pull_request` sobre `main` o `master`. Ejecuta las pruebas de Playwright y publica el reporte HTML como artefacto `playwright-report`.

## Generación de reportes

Cada prueba se muestra en la consola con su navegador y resultado. Además, Playwright genera un reporte HTML en `reports/html/`:

```bash
npx playwright show-report reports/html
```

## Resultados

Pendiente.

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
| Reportes en `reports/` | Un solo lugar para los resultados generados, fuera de Git |
