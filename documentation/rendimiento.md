# Prueba de rendimiento: GET /booking

## Configuración

| Elemento | Valor |
|---|---|
| Herramienta | k6 2.4.0 |
| Script | `performance/booking-list.js` |
| Warm-up | 1 petición a `GET /booking` antes de la carga, fuera de los umbrales |
| Carga | Ramp-up de 30 s hasta 10 usuarios virtuales y 2 min sostenidos (2 min 30 s en total) |
| Pausa entre peticiones de cada usuario | 1 s |
| Ambiente | Ejecución local en Windows 11 contra el servicio público |
| Fecha | 2026-11-29, 22:17 UTC |

El enunciado no aclara si los 30 s de ramp-up están incluidos en los 2 minutos. Se interpretó que no, para medir 2 minutos completos con los 10 usuarios.

## Resultados

| Métrica | Resultado | Umbral | Cumple |
|---|---|---|---|
| Tiempo promedio de respuesta | 215,05 ms | — | — |
| Mínimo / máximo | 209,56 ms / 221,30 ms | — | — |
| P90 | 217,74 ms | — | — |
| P95 | 218,45 ms | < 2000 ms | Sí |
| Throughput | 7,34 peticiones/s (1113 peticiones) | — | — |
| Porcentaje de errores | 0,00 % | < 1 % | Sí |
| Verificaciones correctas | 100 % (2226 de 2226) | > 99 % | Sí |

Los umbrales son una definición propia: el enunciado no fija valores.

## Comportamiento del servicio

- **Estable:** entre la respuesta más rápida y la más lenta hay menos de 12 ms, y P95 está a 3 ms del promedio. No se observó degradación al llegar a 10 usuarios.
- **Dónde se va el tiempo:** en promedio, 73 ms esperando al servidor y 142 ms recibiendo la respuesta. La mayor parte es transferencia: se descargaron 62 MB en total, unos 55 kB por petición, porque `GET /booking` devuelve la lista completa.
- **Throughput:** está limitado por el diseño de la prueba, no por el servidor. Cada usuario hace una petición, la espera (0,2 s) y pausa 1 s, así que 10 usuarios generan como máximo unas 8 peticiones/s. El promedio es menor porque incluye el ramp-up.

## ¿El endpoint soporta adecuadamente la carga definida?

**Sí.** Con 10 usuarios virtuales no hubo errores, el P95 (218 ms) quedó muy por debajo del umbral de 2 s y los tiempos se mantuvieron estables durante toda la prueba.

## Límites de la conclusión

- Vale solo para esta carga. No indica cuál es la capacidad máxima: para eso haría falta una prueba de estrés.
- Es una sola ejecución, desde una sola ubicación y de corta duración.
- El servicio es público y compartido: otros usuarios y la cantidad de reservas existentes cambian los resultados.

## Oportunidad de mejora

Paginar `GET /booking`: hoy devuelve todas las reservas en cada petición y el tamaño crecerá con los datos.

## Evidencia

- [Resumen de consola](performance-results/resumen.txt)
- [Resumen en JSON](performance-results/resumen.json)
- [Reporte HTML](performance-results/reporte.html) (descargar y abrir en el navegador)
