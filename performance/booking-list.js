// Prueba de carga de GET /booking (CP-13)
import { check, sleep } from 'k6';
import http from 'k6/http';

const BASE_URL = 'https://restful-booker.herokuapp.com';

export const options = {
  // Carga: cuántos usuarios virtuales (VUs) hay en cada momento
  stages: [
    { duration: '30s', target: 10 }, // ramp-up: de 0 a 10 usuarios
    { duration: '2m', target: 10 }, // 10 usuarios sostenidos
  ],
  // Condiciones para aprobar. {phase:load} deja fuera el warm-up
  thresholds: {
    'http_req_duration{phase:load}': ['p(95)<2000'], // el 95 % responde en menos de 2 s
    'http_req_failed{phase:load}': ['rate<0.01'], // menos de 1 % de errores
    'http_reqs{phase:load}': ['count>0'], // muestra cuántas peticiones se midieron
    checks: ['rate>0.99'], // más de 99 % de las verificaciones correctas
  },
  // Estadísticas de tiempo que aparecen en el resumen
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
};

// Se ejecuta una sola vez, antes de la carga: despierta el servidor (warm-up)
export function setup() {
  http.get(`${BASE_URL}/booking`, { tags: { phase: 'warmup' } });
}

// Lo que repite cada usuario virtual mientras dura la prueba
export default function () {
  const response = http.get(`${BASE_URL}/booking`, { tags: { phase: 'load' } });

  check(response, {
    'status es 200': (r) => r.status === 200,
    'devuelve una lista con reservas': (r) => r.status === 200 && r.json().length > 0,
  });

  // Pausa del usuario simulado entre una consulta y la siguiente
  sleep(1);
}
