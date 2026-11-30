import { faker } from '@faker-js/faker';
import { type Booking } from '../schemas/booking.schema';

// Devuelve una reserva nueva con nombre y apellido al azar; el prefijo cei- identifica nuestros datos
export function buildBooking(): Booking {
  return {
    firstname: `cei-${faker.person.firstName()}`,
    lastname: `cei-${faker.person.lastName()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: {
      checkin: '2027-01-10',
      checkout: '2027-01-15',
    },
    additionalneeds: 'Breakfast',
  };
}
