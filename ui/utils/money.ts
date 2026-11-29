// Convierte un texto con precio a centavos:
// "$7.99" -> 799 y "Item total: $57.98" -> 5798
export function toCents(text: string): number {
  // split parte el texto por el "$"; [1] es lo que queda después
  const amount = Number(text.split('$')[1]);
  // Sin este control, un texto inesperado daría NaN y una comparación podría pasar
  if (Number.isNaN(amount)) {
    throw new Error(`No se encontró un precio en: "${text}"`);
  }
  return Math.round(amount * 100);
}
