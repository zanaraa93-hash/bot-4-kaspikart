"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/format";
import {
  getTelegramUser,
  getWebApp,
  hapticSuccess,
  isTelegramWebApp,
  type TelegramUserInfo,
} from "@/lib/telegram";

type CartState = Record<number, number>;

type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type OrderPayload = {
  items: OrderItem[];
  total_count: number;
  total_price: number;
  user_name: string;
  user_id: number | null;
  username: string;
};

export default function Shop() {
  const [cart, setCart] = useState<CartState>({});
  const [inTelegram, setInTelegram] = useState(false);
  const [user, setUser] = useState<TelegramUserInfo | null>(null);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  const totalAmount = useMemo(
    () =>
      PRODUCTS.reduce((sum, product) => {
        const qty = cart[product.id] ?? 0;
        return sum + product.price * qty;
      }, 0),
    [cart]
  );

  const buildOrder = useCallback((): OrderPayload => {
    const items: OrderItem[] = PRODUCTS.filter(
      (product) => (cart[product.id] ?? 0) > 0
    ).map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: cart[product.id],
    }));

    return {
      items,
      total_count: cartCount,
      total_price: totalAmount,
      user_name: user?.first_name || "Клиент из Telegram",
      user_id: user?.id ?? null,
      username: user?.username || "",
    };
  }, [cart, cartCount, totalAmount, user]);

  const handleOrder = useCallback(() => {
    setOrderMessage(null);
    const webApp = getWebApp();

    if (!webApp) {
      setOrderMessage(
        "Telegram не найден. Закройте окно и откройте магазин кнопкой «Открыть магазин» в боте."
      );
      return;
    }

    if (totalAmount <= 0) {
      setOrderMessage("Сначала добавьте хотя бы один товар.");
      return;
    }

    setIsSending(true);

    try {
      webApp.ready();
      hapticSuccess();
      const orderPayload = buildOrder();
      // sendData работает только если Mini App открыт через кнопку бота
      webApp.sendData(JSON.stringify(orderPayload));
      setOrderMessage("Отправляем заказ…");
    } catch (error) {
      console.error("Не удалось отправить заказ:", error);
      setOrderMessage(
        "Не получилось отправить заказ. Закройте магазин крестиком и снова нажмите «Открыть магазин» в боте."
      );
      setIsSending(false);
    }
  }, [buildOrder, totalAmount]);

  useEffect(() => {
    const syncTelegram = () => {
      const webApp = getWebApp();
      if (!webApp) {
        setInTelegram(false);
        setUser(null);
        return;
      }

      // ready() в самом начале — чтобы initDataUnsafe.user успел подтянуться
      try {
        webApp.ready();
      } catch {
        // ignore
      }

      const telegram = isTelegramWebApp();
      const tgUser = getTelegramUser();

      setInTelegram(telegram);
      setUser(tgUser);

      if (telegram) {
        try {
          webApp.expand();
        } catch {
          // ignore
        }
      }
    };

    syncTelegram();
    const t1 = window.setTimeout(syncTelegram, 200);
    const t2 = window.setTimeout(syncTelegram, 800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const webApp = getWebApp();
    if (!webApp || !inTelegram) return;

    const orderText = `Заказать карточки на ${formatPrice(totalAmount)} тг`;

    if (totalAmount <= 0) {
      webApp.MainButton.hide();
      return;
    }

    try {
      webApp.MainButton.setText(orderText);
      webApp.MainButton.enable();
      webApp.MainButton.show();
      webApp.MainButton.setParams({
        text: orderText,
        is_active: true,
        is_visible: true,
      });
    } catch {
      // ignore MainButton errors on odd clients
    }
  }, [totalAmount, inTelegram]);

  useEffect(() => {
    const webApp = getWebApp();
    if (!webApp || !inTelegram) return;

    webApp.MainButton.onClick(handleOrder);
    return () => {
      webApp.MainButton.offClick(handleOrder);
    };
  }, [handleOrder, inTelegram]);

  const addProduct = (id: number) => {
    setCart((prev) => ({ ...prev, [id]: 1 }));
  };

  const increase = (id: number) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const decrease = (id: number) => {
    setCart((prev) => {
      const nextQty = (prev[id] ?? 0) - 1;
      if (nextQty <= 0) {
        const rest = { ...prev };
        delete rest[id];
        return rest;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  return (
    <div
      className="mx-auto flex w-full max-w-lg flex-col overflow-x-hidden"
      style={{ minHeight: "var(--tg-viewport-height, 100vh)" }}
    >
      <Header
        cartCount={cartCount}
        firstName={user?.first_name ?? null}
        userId={user?.id ?? null}
        showTelegramHint={!inTelegram}
      />

      <main
        className={`shop-main flex-1 px-3 pt-4 ${
          totalAmount > 0 ? "shop-main--with-order-button" : ""
        }`}
      >
        <div className="grid grid-cols-2 gap-3">
          {PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={cart[product.id] ?? 0}
              onAdd={addProduct}
              onIncrease={increase}
              onDecrease={decrease}
            />
          ))}
        </div>
      </main>

      {totalAmount > 0 && (
        <div className="order-bar">
          {orderMessage && (
            <p className="mb-2 rounded-xl bg-amber-50 px-3 py-2 text-center text-sm text-amber-900">
              {orderMessage}
            </p>
          )}
          <button
            type="button"
            onClick={handleOrder}
            disabled={isSending}
            className="w-full rounded-2xl bg-[var(--tg-theme-button-color,#2481cc)] px-4 py-3.5 text-base font-semibold text-[var(--tg-theme-button-text-color,#ffffff)] active:opacity-90 disabled:opacity-70"
          >
            {isSending
              ? "Отправляем…"
              : `Заказать карточки на ${formatPrice(totalAmount)} тг`}
          </button>
        </div>
      )}
    </div>
  );
}
