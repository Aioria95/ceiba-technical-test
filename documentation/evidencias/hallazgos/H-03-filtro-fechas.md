# H-03. Filtro por fechas

Fecha: 2026-11-30 · Servidor: https://restful-booker.herokuapp.com

La documentación (`/apidoc`) dice: "Return bookings that have a checkin date greater than or equal to the set checkin date" (igual para checkout).

Reserva de prueba: **1894**, entrada `2026-12-10`, salida `2026-12-15`.

## Resumen

| Caso | Filtro | Esperado | Obtenido | Resultado |
|---|---|---|---|---|
| 1 | `checkin=2026-12-09` | Incluye la reserva | Incluye la reserva | Correcto |
| 2 | `checkin=2026-12-10` | Incluye la reserva | No la incluye | **Falla** |
| 3 | `checkout=2026-12-14` | Incluye la reserva | No la incluye | **Falla** |
| 4 | `checkout=2026-12-16` | No la incluye | Incluye la reserva | **Falla** |

## Peticiones y respuestas

### Reserva de prueba

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "lastname": "cei-Bayer",
  "totalprice": 100,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2026-12-10",
    "checkout": "2026-12-15"
  }
}
```
**Respuesta: 200**
```
{
  "bookingid": 1894,
  "booking": {
    "firstname": "cei-Chandler",
    "lastname": "cei-Bayer",
    "totalprice": 100,
    "depositpaid": true,
    "bookingdates": {
      "checkin": "2026-12-10",
      "checkout": "2026-12-15"
    }
  }
}
```

### Caso 1: checkin=2026-12-09

**Petición**
```
GET /booking?lastname=cei-Bayer&checkin=2026-12-09
```
**Respuesta: 200**
```
[
  {
    "bookingid": 1886
  },
  {
    "bookingid": 1887
  },
  {
    "bookingid": 1888
  },
  {
    "bookingid": 1890
  },
  {
    "bookingid": 1892
  },
  {
    "bookingid": 1893
  },
  {
    "bookingid": 1894
  }
]
```

### Caso 2: checkin=2026-12-10

**Petición**
```
GET /booking?lastname=cei-Bayer&checkin=2026-12-10
```
**Respuesta: 200**
```
[
  {
    "bookingid": 1892
  }
]
```

### Caso 3: checkout=2026-12-14

**Petición**
```
GET /booking?lastname=cei-Bayer&checkout=2026-12-14
```
**Respuesta: 200**
```
[
  {
    "bookingid": 1893
  }
]
```

### Caso 4: checkout=2026-12-16

**Petición**
```
GET /booking?lastname=cei-Bayer&checkout=2026-12-16
```
**Respuesta: 200**
```
[
  {
    "bookingid": 1886
  },
  {
    "bookingid": 1887
  },
  {
    "bookingid": 1888
  },
  {
    "bookingid": 1890
  },
  {
    "bookingid": 1893
  },
  {
    "bookingid": 1894
  }
]
```
