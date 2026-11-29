import { expect, test } from '../fixtures/api.fixture';
import { bookingSchema } from '../schemas/booking.schema';

test('responde 404 al consultar una reserva inexistente', async ({ bookingClient }) => {
  const { response } = await bookingClient.get(999999999);

  expect(response.status()).toBe(404);
});

test('rechaza actualizar sin token y no cambia los datos', async ({ bookingClient, existingBooking }) => {
  const changes = { ...existingBooking.data, totalprice: 999 };

  const { response } = await bookingClient.update(existingBooking.id, changes);

  expect(response.status()).toBe(403);
  const current = await bookingClient.get(existingBooking.id);
  expect(bookingSchema.parse(await current.response.json())).toEqual(existingBooking.data);
});

test('rechaza eliminar sin token y la reserva sigue existiendo', async ({ bookingClient, existingBooking }) => {
  const { response } = await bookingClient.delete(existingBooking.id);

  expect(response.status()).toBe(403);
  const current = await bookingClient.get(existingBooking.id);
  expect(current.response.status()).toBe(200);
});
