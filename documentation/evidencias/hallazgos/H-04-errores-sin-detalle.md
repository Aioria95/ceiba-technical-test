# H-04. Errores sin explicación

Fecha: 2026-11-30 · Servidor: https://restful-booker.herokuapp.com

### Número en firstname
```
POST /booking
{"firstname":123,"lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 500
Internal Server Error
```

### Falta lastname
```
POST /booking
{"firstname":"Ana","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 500
Internal Server Error
```

### Cuerpo vacío
```
POST /booking
{}

Respuesta: 500
Internal Server Error
```

### Fecha inválida en el filtro
```
GET /booking?checkin=abc

Respuesta: 500
Internal Server Error
```
