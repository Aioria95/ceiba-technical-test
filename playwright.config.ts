import { defineConfig, devices } from '@playwright/test';

// Documentación: https://playwright.dev/docs/test-configuration
export default defineConfig({
  // Ejecuta en paralelo las pruebas, incluso las de un mismo archivo
  fullyParallel: true,
  // En CI falla si quedó un test.only olvidado
  forbidOnly: !!process.env.CI,
  // 1 reintento solo en CI
  retries: process.env.CI ? 1 : 0,
  // En CI una prueba a la vez; en local Playwright decide
  workers: process.env.CI ? 1 : undefined,
  // Capturas y trazas de las pruebas
  outputDir: 'reports/test-results',
  // 'list' muestra cada prueba y su navegador en la consola; 'html' genera el reporte
  reporter: [['list'], ['html', { outputFolder: 'reports/html' }]],

  use: {
    // getByTestId() busca el atributo data-test que usa SauceDemo
    testIdAttribute: 'data-test',
    // Guarda la traza cuando se reintenta una prueba que falló
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'api',
      testDir: './api/tests',
      use: {
        baseURL: 'https://restful-booker.herokuapp.com',
        // Pide las respuestas en formato JSON
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
    {
      name: 'ui-chromium',
      testDir: './ui/tests',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://www.saucedemo.com' },
    },

    // Para ejecutar en otro navegador, descomentar el bloque correspondiente.
    // {
    //   name: 'ui-firefox',
    //   testDir: './ui/tests',
    //   use: { ...devices['Desktop Firefox'], baseURL: 'https://www.saucedemo.com' },
    // },
    // {
    //   name: 'ui-webkit',
    //   testDir: './ui/tests',
    //   use: { ...devices['Desktop Safari'], baseURL: 'https://www.saucedemo.com' },
    // },
  ],
});
