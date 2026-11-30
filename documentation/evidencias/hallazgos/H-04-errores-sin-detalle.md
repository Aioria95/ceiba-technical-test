# H-04. Errores sin explicación

Fecha: 2026-11-30 · Servidor: https://restful-booker.herokuapp.com

## Resumen

| Caso | Qué se envió | Esperado | Obtenido |
|---|---|---|---|
| 1. Número en firstname | `firstname: 123` | `400` con el motivo | `500` Internal Server Error |
| 2. Falta lastname | Sin `lastname` | `400` con el motivo | `500` Internal Server Error |
| 3. Cuerpo vacío | `{}` | `400` con el motivo | `500` Internal Server Error |
| 4. Fecha inválida en el filtro | `?checkin=abc` | `400` con el motivo | `500` Internal Server Error |

## Peticiones y respuestas

### Caso 1: Número en firstname

**Petición**
```
POST /booking
{
  "firstname": 123,
  "lastname": "cei-Bayer",
  "totalprice": 100,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2026-12-10",
    "checkout": "2026-12-15"
  }
}
```
**Respuesta: 500**
```
Internal Server Error
```

### Caso 2: Falta lastname

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "totalprice": 100,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2026-12-10",
    "checkout": "2026-12-15"
  }
}
```
**Respuesta: 500**
```
Internal Server Error
```

### Caso 3: Cuerpo vacío

**Petición**
```
POST /booking
{}
```
**Respuesta: 500**
```
Internal Server Error
```

### Caso 4: Fecha inválida en el filtro

**Petición**
```
GET /booking?checkin=abc
```
**Respuesta: 500**
```
Internal Server Error
```
