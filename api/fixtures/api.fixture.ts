import { expect, test as base } from '@playwright/test';
import { BookingClient } from '../clients/BookingClient';
import { buildBooking } from '../data/booking';
import { type Booking } from '../schemas/booking.schema';

type ApiFixtures = {
  bookingClient: BookingClient;
  // La prueba anota aquí los id que crea, para borrarlos al terminar
  bookingsToDelete: number[];
  // Reserva ya creada, para las pruebas que necesitan una
  existingBooking: { id: number; data: Booking };
};

export const test = base.extend<ApiFixtures>({
  bookingClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  bookingsToDelete: async ({ bookingClient }, use) => {
    const ids: number[] = [];
    await use(ids); // aquí se ejecuta la prueba

    // Teardown: se ejecuta aunque la prueba falle
    if (ids.length === 0) {
      return;
    }
    const token = await bookingClient.createToken();
    for (const id of ids) {
      const { response } = await bookingClient.delete(id, token);
      // 201: eliminada ahora. 405: la prueba ya la había eliminado
      expect([201, 405], `limpieza de la reserva ${id}`).toContain(response.status());
    }
  },

  existingBooking: async ({ bookingClient, bookingsToDelete }, use) => {
    const data = buildBooking();
    const { response } = await bookingClient.create(data);
    expect(response.status()).toBe(200);
    const { bookingid } = await response.json();
    bookingsToDelete.push(bookingid);

    await use({ id: bookingid, data });
  },
});

export { expect } from '@playwright/test';
