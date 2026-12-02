import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "KaspiKart — Карточки за 1 минуту",
  description:
    "Сервис создания продающих карточек товаров для Kaspi и Instagram",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
        <Script id="tg-webapp-ready" strategy="beforeInteractive">
          {`try{window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.ready();}catch(e){}`}
        </Script>
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
