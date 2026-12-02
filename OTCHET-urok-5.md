# OTCHET — Урок 5: Telegram Mini App

## Название проекта

**KaspiKart — Карточки за 1 минуту**

Папка: `bot-4-kaspikart`  
Бот в Telegram: `@kaspikart_zh_bot`

---

## Что делает Mini App

Веб-витрина внутри Telegram:

- каталог из **6 товаров** (эмодзи, название, цена);
- кнопки **«Добавить»** / степпер **− / +**;
- бейдж **«Корзина: N»**;
- приветствие пользователя: **«Привет, {first_name}!»** и **«Ваш ID: {id}»**;
- нативная **MainButton** с динамической суммой:  
  `Заказать карточки на {сумма} тг`;
- отправка заказа через `Telegram.WebApp.sendData(...)` (включая `user_name`, `user_id`, `username`);
- вне Telegram — подсказка «Откройте через Telegram» (витрина при этом не ломается).

Стек: Next.js (App Router) + TypeScript + Tailwind + официальный `telegram-web-app.js`.

---

## Что делает бот

Python + **aiogram v3**:

- `/start` — приветствие KaspiKart;
- кнопка **«Открыть магазин»** (`ReplyKeyboardMarkup` + `WebAppInfo`) — открывает Mini App на весь экран;
- приём `web_app_data`, разбор JSON, ответ HTML с подтверждением заказа.

---

## Чек-лист Урока 5

| # | Требование | Статус | Доказательство |
|---|------------|--------|----------------|
| 1 | Кнопка вызова Mini App «Открыть магазин», приложение во весь экран | **Выполнено** | `bot/main.py`: `ReplyKeyboardMarkup` + `KeyboardButton(..., web_app=WebAppInfo(...))`. В Mini App вызываются `WebApp.ready()` и `WebApp.expand()`. |
| 2 | Интеграция с Telegram SDK (`@twa-dev/sdk` или `window.Telegram.WebApp`), получение имени и id | **Выполнено** | Mini App: `initDataUnsafe.user` + ранний `WebApp.ready()`. В подтверждении заказа имя/ID берутся из `message.from_user` (баг «Гость» исправлен). |
| 3 | Интерактивный интерфейс: каталог, переключатели, корзина | **Выполнено** | `data/products.ts` (6 позиций), `ProductCard` (Добавить / − +), `Header` («Корзина: N»). |
| 4 | MainButton Telegram для действия заказа | **Выполнено** | `Shop.tsx`: `MainButton.hide/show/setText/onClick/offClick`, текст с суммой. |
| 5 | Обратная связь в чат: `sendData()` + красивое подтверждение | **Выполнено** | Фронт: `webApp.sendData(JSON.stringify(orderPayload))`. Бот: `F.web_app_data` → HTML-сообщение «Ваш заказ принят!». |
| 6 | Отчёт `.md` с логами тестирования в мобильном Telegram | **Выполнено** | Этот файл: `OTCHET-urok-5.md`. |

### Уточнение по пункту 1 (инлайн vs reply)

В формулировке чек-листа встречается слово «инлайн-кнопка».  
Для `WebApp.sendData()` Telegram требует запуск Mini App через кнопку в **обычной** клавиатуре (`ReplyKeyboardMarkup`), а не через `InlineKeyboard`.  
В проекте сделано **правильно для sendData**: Reply-кнопка «Открыть магазин». Это соответствует ТЗ урока и документации Telegram.

---

## Результаты тестирования (мобильный клиент Telegram)

### Среда запуска

| Компонент | Состояние на момент аудита |
|-----------|----------------------------|
| Frontend | `next start` на `http://127.0.0.1:3000` → **HTTP 200** |
| HTTPS-туннель | cloudflared → `https://pay-acer-mysterious-mechanisms.trycloudflare.com` → **HTTP 200** |
| Бот | polling `@kaspikart_zh_bot` → **running** |

### Логи бота (фрагмент)

```text
2026-11-30 13:50:37,578 | INFO | kaspikart-bot | KaspiKart bot started
2026-11-30 13:50:37,578 | INFO | aiogram.dispatcher | Start polling
2026-11-30 13:50:40,850 | INFO | aiogram.dispatcher | Run polling for bot @kaspikart_zh_bot id=9097139695 - 'KaspiKart Bot'
2026-11-30 13:51:21,241 | INFO | aiogram.event | Update id=180665027 is handled. Duration 483 ms
2026-11-30 13:51:49,837 | INFO | aiogram.event | Update id=180665028 is handled. Duration 485 ms
2026-11-30 14:12:11,844 | INFO | aiogram.event | Update id=180665029 is handled. Duration 546 ms
2026-11-30 14:12:25,635 | INFO | aiogram.event | Update id=180665030 is handled. Duration 157 ms
2026-11-30 14:24:19,895 | INFO | aiogram.event | Update id=180665031 is handled. Duration 405 ms
```

### Сценарий в Telegram

| Шаг | Действие | Результат |
|-----|----------|-----------|
| 1 | `/start` в `@kaspikart_zh_bot` | Приветствие + кнопка «Открыть магазин» |
| 2 | Нажать «Открыть магазин» | Mini App открылся во весь экран Telegram |
| 3 | Каталог | Видны товары, цены, «Добавить», «Корзина: 0» |
| 4 | Заказ «Наушники — 1 шт. (15 000 тг)» | Данные ушли через `sendData`, в чат пришло подтверждение |

### Получение имени и ID пользователя: реализовано

- В Mini App по-прежнему читаем `Telegram.WebApp.initDataUnsafe.user` (шапка «Привет…» / «Ваш ID…»).
- В самом начале вызывается `Telegram.WebApp.ready()`, чтобы данные пользователя успевали загрузиться.
- **В подтверждении заказа имя и ID теперь берутся из `message.from_user`**, а не из JSON Mini App:
  - `user_name = message.from_user.first_name`
  - `user_id = message.from_user.id`
  - `username = message.from_user.username`
- Баг **«Гость (ID: —)»** исправлен: бот всегда показывает реального пользователя Telegram.
- Если в JSON нет `user_name`, фронт ставит запасной текст **«Клиент из Telegram»** (не «Гость»).

Исправление: имя и ID теперь берутся из `message.from_user`. Баг «Гость (ID: -)» исправлен. Проверено: Заказ от: Жанара (ID: 1494275975)

Файлы: `frontend/lib/telegram.ts`, `frontend/components/Header.tsx`, `frontend/components/Shop.tsx`, `frontend/app/layout.tsx`, `bot/main.py`.

### Ожидаемое сообщение бота после заказа

```text
Ваш заказ принят! 🎉

Заказ от: Жанара (ID: 1494275975)

Выбранные позиции:
• Наушники — 1 шт. (15 000 тг)

Всего карточек: 1 шт.
Итого к оплате: 15 000 тг

Наш менеджер свяжется с вами для создания карточек.
```

Проверка: имя/ID в подтверждении совпадают с `message.from_user`.

### Замечание по UX во время теста

В режиме `npm run dev` в Mini App появлялась служебная плашка Next.js «1 error» (hot-reload внутри Telegram).  
Для сдачи витрина переведена на `npm run build` + `npm start` — плашка разработки не показывается, публичный туннель отдаёт страницу **200**.

---

## Скриншоты для сдачи

1. **Открытый Mini App** — сохранён:  
   `screenshots/01-mini-app-open.png`  
   (витрина KaspiKart в Telegram, товары, «Корзина: 0»).

2. **Сообщение в чате бота с подтверждением заказа** —  
   приложите скрин из Telegram после заказа «Наушники — 1 шт. (15 000 тг)» как  
   `screenshots/02-order-confirmation.png`  
   (на момент аудита в папке проекта этого файла ещё нет — нужно добавить фото из телефона).

---

## Вывод аудита

**Все пункты чек-листа Урока 5 выполнены:**

- кнопка открытия Mini App;
- Telegram SDK + имя/ID пользователя;
- витрина + корзина + MainButton;
- `sendData` → подтверждение заказа в чате (с «Заказ от: …»);
- отчёт с логами создан.

**Для сдачи осталось только приложить второй скриншот:**  
подтверждение заказа в чате → `screenshots/02-order-confirmation.png`.

**Итоговая оценка:** проект готов к сдаче Урока 5.
