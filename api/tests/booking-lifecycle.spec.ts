import { buildBooking } from '../data/booking';
import { MAX_RESPONSE_MS } from '../data/limits';
import { expect, test } from '../fixtures/api.fixture';
import { bookingSchema, createdBookingSchema } from '../schemas/booking.schema';

test('crea, consulta, actualiza y elimina una reserva', async ({ bookingClient, bookingsToDelete }) => {
  const newBooking = buildBooking();
  const updatedBooking = { ...newBooking, totalprice: 200, additionalneeds: 'Late checkout' };
  let bookingId = 0;

  await test.step('POST: crear la reserva', async () => {
    const { response, durationMs } = await bookingClient.create(newBooking);
    const body = await response.json();
    // Se anota antes de verificar: si algo falla después, igual se borra
    if (body.bookingid) {
      bookingsToDelete.push(body.bookingid);
    }

    expect(response.status()).toBe(200);
    expect(durationMs).toBeLessThan(MAX_RESPONSE_MS);
    const created = createdBookingSchema.parse(body);
    expect(created.booking).toEqual(newBooking);
    bookingId = created.bookingid;
  });

  await test.step('GET: consultar la reserva creada', async () => {
    const { response, durationMs } = await bookingClient.get(bookingId);

    expect(response.status()).toBe(200);
    expect(durationMs).toBeLessThan(MAX_RESPONSE_MS);
    expect(bookingSchema.parse(await response.json())).toEqual(newBooking);
  });

  const token = await bookingClient.createToken();

  await test.step('PUT: actualizar la reserva', async () => {
    const { response, durationMs } = await bookingClient.update(bookingId, updatedBooking, token);

    expect(response.status()).toBe(200);
    expect(durationMs).toBeLessThan(MAX_RESPONSE_MS);
    expect(bookingSchema.parse(await response.json())).toEqual(updatedBooking);
  });

  await test.step('GET: comprobar que la actualización se guardó', async () => {
    const { response, durationMs } = await bookingClient.get(bookingId);

    expect(response.status()).toBe(200);
    expect(durationMs).toBeLessThan(MAX_RESPONSE_MS);
    expect(bookingSchema.parse(await response.json())).toEqual(updatedBooking);
  });

  await test.step('DELETE: eliminar la reserva', async () => {
    const { response, durationMs } = await bookingClient.delete(bookingId, token);

    // La documentación de la API indica 201 para una eliminación correcta
    expect(response.status()).toBe(201);
    expect(durationMs).toBeLessThan(MAX_RESPONSE_MS);
  });

  await test.step('GET: la reserva ya no está disponible', async () => {
    const { response, durationMs } = await bookingClient.get(bookingId);

    expect(response.status()).toBe(404);
    expect(durationMs).toBeLessThan(MAX_RESPONSE_MS);
  });
});
