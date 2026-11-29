import { z } from 'zod';

// strictObject: todos los campos son obligatorios y no se admiten campos de más
export const bookingSchema = z.strictObject({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number(),
  depositpaid: z.boolean(),
  bookingdates: z.strictObject({
    checkin: z.iso.date(), // formato AAAA-MM-DD
    checkout: z.iso.date(),
  }),
  additionalneeds: z.string(),
});

// Respuesta de POST /booking
export const createdBookingSchema = z.strictObject({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});

// Tipo de TypeScript obtenido del esquema: se define la forma una sola vez
export type Booking = z.infer<typeof bookingSchema>;
