import { randomUUID } from 'node:crypto';
import { type Booking } from '../schemas/booking.schema';

// Devuelve una reserva nueva con un apellido único, para no confundirla con datos de terceros
export function buildBooking(): Booking {
  return {
    firstname: 'Ana',
    lastname: `Prueba-${randomUUID()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: {
      checkin: '2027-01-10',
      checkout: '2027-01-15',
    },
    additionalneeds: 'Breakfast',
  };
}
