# Prueba técnica de QA

## Descripción del proyecto

Solución de aseguramiento de calidad que reúne en un solo repositorio:

- Automatización UI sobre [SauceDemo](https://www.saucedemo.com).
- Pruebas de API y de rendimiento sobre [Restful Booker](https://restful-booker.herokuapp.com).
- Ejecución automática en un pipeline CI/CD.

> **Estado:** en construcción. El proyecto está inicializado y están definidos la [estrategia](documentation/estrategia.md) y los [casos de prueba](documentation/casos-de-prueba.md); las pruebas de la solución todavía no están implementadas.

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

- Navegador: Chromium. Firefox y WebKit están comentados en el bloque `projects`.
- Reintentos: 1 en CI y 0 en local.

## Ejecución

### UI

Por ahora solo existe la prueba de ejemplo que genera Playwright:

```bash
npx playwright test
```

### API

Pendiente.

### Performance

Pendiente.

### Pipeline

El workflow `.github/workflows/playwright.yml` se activa con `push` y `pull_request` sobre `main` o `master`. Por ahora ejecuta solo la prueba de ejemplo.

## Generación de reportes

Cada prueba se muestra en la consola con su navegador y resultado. Además, Playwright genera un reporte HTML en `playwright-report/`:

```bash
npx playwright show-report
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
