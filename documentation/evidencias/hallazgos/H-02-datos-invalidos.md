# H-02. Datos inválidos que la API acepta

Fecha: 2026-11-30 · Servidor: https://restful-booker.herokuapp.com

## Resumen

| Caso | Qué se envió | Esperado | Obtenido |
|---|---|---|---|
| 1. Precio negativo | `totalprice: -500` | Rechazo (`400`) | `200`, guarda totalprice: `-500` |
| 2. Texto en el precio | `totalprice: "abc"` | Rechazo (`400`) | `200`, guarda totalprice: `null` |
| 3. Precio con decimales | `totalprice: 99.99` | Rechazo (`400`) | `200`, guarda totalprice: `99` |
| 4. Texto "false" en depositpaid | `depositpaid: "false"` | Rechazo (`400`) | `200`, guarda depositpaid: `true` |
| 5. Fechas que no son fechas | `bookingdates: {"checkin":"manana","checkout":"abc"}` | Rechazo (`400`) | `200`, guarda `{"checkin":"0NaN-aN-aN","checkout":"0NaN-aN-aN"}` |
| 6. Salida anterior a la entrada | `bookingdates: {"checkin":"2026-12-10","checkout":"2026-12-01"}` | Rechazo (`400`) | `200`, guarda `{"checkin":"2026-12-10","checkout":"2026-12-01"}` |

## Peticiones y respuestas

### Caso 1: Precio negativo

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "lastname": "cei-Bayer",
  "totalprice": -500,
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
  "bookingid": 1886,
  "booking": {
    "firstname": "cei-Chandler",
    "lastname": "cei-Bayer",
    "totalprice": -500,
    "depositpaid": true,
    "bookingdates": {
      "checkin": "2026-12-10",
      "checkout": "2026-12-15"
    }
  }
}
```

### Caso 2: Texto en el precio

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "lastname": "cei-Bayer",
  "totalprice": "abc",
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
  "bookingid": 1887,
  "booking": {
    "firstname": "cei-Chandler",
    "lastname": "cei-Bayer",
    "totalprice": null,
    "depositpaid": true,
    "bookingdates": {
      "checkin": "2026-12-10",
      "checkout": "2026-12-15"
    }
  }
}
```

### Caso 3: Precio con decimales

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "lastname": "cei-Bayer",
  "totalprice": 99.99,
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
  "bookingid": 1888,
  "booking": {
    "firstname": "cei-Chandler",
    "lastname": "cei-Bayer",
    "totalprice": 99,
    "depositpaid": true,
    "bookingdates": {
      "checkin": "2026-12-10",
      "checkout": "2026-12-15"
    }
  }
}
```

### Caso 4: Texto "false" en depositpaid

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "lastname": "cei-Bayer",
  "totalprice": 100,
  "depositpaid": "false",
  "bookingdates": {
    "checkin": "2026-12-10",
    "checkout": "2026-12-15"
  }
}
```
**Respuesta: 200**
```
{
  "bookingid": 1890,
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

### Caso 5: Fechas que no son fechas

**Petición**
```
POST /booking
{
  "firstname": "cei-Chandler",
  "lastname": "cei-Bayer",
  "totalprice": 100,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "manana",
    "checkout": "abc"
  }
}
```
**Respuesta: 200**
```
{
  "bookingid": 1892,
  "booking": {
    "firstname": "cei-Chandler",
    "lastname": "cei-Bayer",
    "totalprice": 100,
    "depositpaid": true,
    "bookingdates": {
      "checkin": "0NaN-aN-aN",
      "checkout": "0NaN-aN-aN"
    }
  }
}
```

### Caso 6: Salida anterior a la entrada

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
    "checkout": "2026-12-01"
  }
}
```
**Respuesta: 200**
```
{
  "bookingid": 1893,
  "booking": {
    "firstname": "cei-Chandler",
    "lastname": "cei-Bayer",
    "totalprice": 100,
    "depositpaid": true,
    "bookingdates": {
      "checkin": "2026-12-10",
      "checkout": "2026-12-01"
    }
  }
}
```
