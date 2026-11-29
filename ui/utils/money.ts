// Convierte un precio en texto a centavos: "$7.99" -> 799
export function toCents(price: string): number {
  return Math.round(Number(price.replace('$', '')) * 100);
}
