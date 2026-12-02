type HeaderProps = {
  cartCount: number;
  firstName?: string | null;
  userId?: number | null;
  showTelegramHint?: boolean;
};

export default function Header({
  cartCount,
  firstName,
  userId,
  showTelegramHint = false,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-black/5 bg-[var(--tg-theme-bg-color,#ffffff)]/95 px-4 py-3 backdrop-blur-sm">
      {showTelegramHint && (
        <div className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Откройте через Telegram
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold leading-tight text-[var(--tg-theme-text-color,#111111)]">
            KaspiKart
          </h1>
          <p className="mt-0.5 text-sm text-[var(--tg-theme-hint-color,#6b7280)]">
            Карточки за 1 минуту
          </p>

          {firstName ? (
            <div className="mt-2 space-y-0.5 text-sm text-[var(--tg-theme-text-color,#111111)]">
              <p className="font-medium">Привет, {firstName}!</p>
              {userId != null && (
                <p className="text-[var(--tg-theme-hint-color,#6b7280)]">
                  Ваш ID: {userId}
                </p>
              )}
            </div>
          ) : null}
        </div>

        <div className="shrink-0 rounded-full bg-[var(--tg-theme-button-color,#2481cc)] px-3 py-1.5 text-sm font-medium text-[var(--tg-theme-button-text-color,#ffffff)]">
          Корзина: {cartCount}
        </div>
      </div>
    </header>
  );
}
