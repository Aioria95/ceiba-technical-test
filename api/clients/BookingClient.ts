import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { apiCredentials } from '../data/credentials';
import { type Booking } from '../schemas/booking.schema';

// La respuesta y cuánto tardó en llegar
export type TimedResponse = {
  response: APIResponse;
  durationMs: number;
};

// Llamadas a Restful Booker. No verifica nada: eso lo hacen las pruebas
export class BookingClient {
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async createToken(): Promise<string> {
    const { response } = await this.send('POST', '/auth', { data: apiCredentials });
    const body = await response.json();
    // La API responde 200 aunque las credenciales fallen: se comprueba que llegó el token
    if (!body.token) {
      throw new Error(`No se obtuvo el token: ${JSON.stringify(body)}`);
    }
    return body.token;
  }

  async create(booking: Booking) {
    return this.send('POST', '/booking', { data: booking });
  }

  async get(id: number) {
    return this.send('GET', `/booking/${id}`);
  }

  // Sin token se envía la petición sin autorización (casos negativos)
  async update(id: number, booking: Booking, token?: string) {
    return this.send('PUT', `/booking/${id}`, { data: booking, headers: this.authHeaders(token) });
  }

  async delete(id: number, token?: string) {
    return this.send('DELETE', `/booking/${id}`, { headers: this.authHeaders(token) });
  }

  private authHeaders(token?: string): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }

  // Único punto por donde salen las peticiones: aquí se mide el tiempo
  private async send(
    method: string,
    url: string,
    options: { data?: object; headers?: Record<string, string> } = {},
  ): Promise<TimedResponse> {
    const start = Date.now();
    const response = await this.request.fetch(url, { ...options, method });
    return { response, durationMs: Date.now() - start };
  }
}
