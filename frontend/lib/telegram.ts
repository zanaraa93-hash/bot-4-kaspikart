export type TelegramUserInfo = {
  id: number;
  first_name: string;
  username: string;
};

export function getWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

/** true, если страница открыта внутри Telegram Mini App */
export function isTelegramWebApp(): boolean {
  const webApp = getWebApp();
  if (!webApp) return false;
  if (webApp.initData) return true;
  if (webApp.initDataUnsafe?.user) return true;
  const platform = (webApp.platform || "").toLowerCase();
  // В обычном браузере обычно platform = "unknown"
  return Boolean(platform) && platform !== "unknown";
}

export function getTelegramUser(): TelegramUserInfo | null {
  const user = getWebApp()?.initDataUnsafe?.user;
  if (!user || typeof user.id !== "number") return null;

  return {
    id: user.id,
    first_name: user.first_name || "друг",
    username: user.username || "",
  };
}

export function hapticLight(): void {
  try {
    getWebApp()?.HapticFeedback.impactOccurred("light");
  } catch {
    // Вне Telegram WebApp виброотклик недоступен
  }
}

export function hapticSuccess(): void {
  try {
    getWebApp()?.HapticFeedback.notificationOccurred("success");
  } catch {
    // Вне Telegram WebApp виброотклик недоступен
  }
}
