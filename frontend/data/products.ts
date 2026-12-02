export type Product = {
  id: number;
  name: string;
  price: number;
  emoji: string;
};

export const PRODUCTS: Product[] = [
  { id: 1, name: "Наушники", price: 15000, emoji: "🎧" },
  { id: 2, name: "Смарт-часы", price: 25000, emoji: "⌚" },
  { id: 3, name: "Сумка", price: 18000, emoji: "👜" },
  { id: 4, name: "Кроссовки", price: 32000, emoji: "👟" },
  { id: 5, name: "Крем для лица", price: 9000, emoji: "🧴" },
  { id: 6, name: "Фен", price: 21000, emoji: "💨" },
];
