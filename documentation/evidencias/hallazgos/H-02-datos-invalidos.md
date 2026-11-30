# H-02. Datos inválidos que la API acepta

Fecha: 2026-11-30 · Servidor: https://restful-booker.herokuapp.com

### Precio negativo
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":-500,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 200
{"bookingid":3349,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":-500,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}}
```

### Texto en el precio
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":"abc","depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 200
{"bookingid":3351,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":null,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}}
```

### Precio con decimales
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":99.99,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 200
{"bookingid":3355,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":99,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}}
```

### Texto "false" en depositpaid
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":"false","bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}

Respuesta: 200
{"bookingid":3356,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-15"}}}
```

### Fechas que no son fechas
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"manana","checkout":"abc"}}

Respuesta: 200
{"bookingid":3358,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"0NaN-aN-aN","checkout":"0NaN-aN-aN"}}}
```

### Salida anterior a la entrada
```
POST /booking
{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-01"}}

Respuesta: 200
{"bookingid":3361,"booking":{"firstname":"Ana","lastname":"Evidencia1796049416452","totalprice":100,"depositpaid":true,"bookingdates":{"checkin":"2026-12-10","checkout":"2026-12-01"}}}
```
