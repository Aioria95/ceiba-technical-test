# H-03. Filtro por fechas

Fecha: 2026-11-30 · Servidor: https://restful-booker.herokuapp.com

Documentación (`/apidoc`): "Return bookings that have a checkin date greater than or equal to the set checkin date" (igual para checkout).

### Reserva de prueba (entrada 10, salida 15 de diciembre)
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452Filtro","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 200
{"bookingid":3362,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452Filtro","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}}
```

### checkin=2026-12-09 (según la documentación: incluye la reserva 3362)
```
GET /booking?lastname=Evidencia1796049416452Filtro&checkin=2026-12-09

Respuesta: 200
[{"bookingid":3362}]
```

### checkin=2026-12-10 (según la documentación: incluye la reserva 3362)
```
GET /booking?lastname=Evidencia1796049416452Filtro&checkin=2026-12-10

Respuesta: 200
[]
```

### checkout=2026-12-14 (según la documentación: incluye la reserva 3362)
```
GET /booking?lastname=Evidencia1796049416452Filtro&checkout=2026-12-14

Respuesta: 200
[]
```

### checkout=2026-12-16 (según la documentación: no incluye la reserva 3362)
```
GET /booking?lastname=Evidencia1796049416452Filtro&checkout=2026-12-16

Respuesta: 200
[{"bookingid":3362}]
```
