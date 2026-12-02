/** Форматирует число с пробелами между тысячами: 15000 → "15 000" */
export function formatPrice(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
