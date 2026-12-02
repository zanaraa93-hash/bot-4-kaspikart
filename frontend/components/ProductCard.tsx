"use client";

import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { hapticLight } from "@/lib/telegram";

type ProductCardProps = {
  product: Product;
  quantity: number;
  onAdd: (id: number) => void;
  onIncrease: (id: number) => void;
  onDecrease: (id: number) => void;
};

export default function ProductCard({
  product,
  quantity,
  onAdd,
  onIncrease,
  onDecrease,
}: ProductCardProps) {
  const handleAdd = () => {
    hapticLight();
    onAdd(product.id);
  };

  const handleIncrease = () => {
    hapticLight();
    onIncrease(product.id);
  };

  const handleDecrease = () => {
    hapticLight();
    onDecrease(product.id);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-[var(--tg-theme-secondary-bg-color,#f3f4f6)]">
      <div className="flex h-28 items-center justify-center bg-[var(--tg-theme-button-color,#2481cc)]/10 text-5xl">
        <span aria-hidden>{product.emoji}</span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h2 className="text-sm font-semibold leading-snug text-[var(--tg-theme-text-color,#111111)]">
          {product.name}
        </h2>
        <p className="text-sm font-medium text-[var(--tg-theme-text-color,#111111)]">
          {formatPrice(product.price)} ₸
        </p>

        <div className="mt-auto pt-1">
          {quantity === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="w-full rounded-xl bg-[var(--tg-theme-button-color,#2481cc)] px-3 py-2 text-sm font-medium text-[var(--tg-theme-button-text-color,#ffffff)] active:opacity-90"
            >
              Добавить
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--tg-theme-bg-color,#ffffff)] px-1 py-1">
              <button
                type="button"
                onClick={handleDecrease}
                aria-label="Уменьшить"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--tg-theme-button-color,#2481cc)] text-lg font-bold leading-none text-[var(--tg-theme-button-text-color,#ffffff)] active:opacity-90"
              >
                −
              </button>
              <span className="min-w-6 text-center text-sm font-semibold text-[var(--tg-theme-text-color,#111111)]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleIncrease}
                aria-label="Увеличить"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--tg-theme-button-color,#2481cc)] text-lg font-bold leading-none text-[var(--tg-theme-button-text-color,#ffffff)] active:opacity-90"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
