# KaspiKart — Карточки за 1 минуту

MVP Telegram Mini App + бот для заказа продающих карточек товаров (Kaspi / Instagram).

```
bot-4-kaspikart/
├── frontend/   # Next.js (витрина Mini App)
└── bot/        # Python + aiogram (приём заказов)
```

---

## Что нужно заранее

1. Токен бота от [@BotFather](https://t.me/BotFather)
2. Node.js 18+ и npm
3. Python 3.11+
4. Туннель для HTTPS (Mini App работает только по HTTPS):
   - [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/) **или**
   - [ngrok](https://ngrok.com/download)

---

## 1. Запуск фронтенда (Mini App)

Откройте терминал:

```bash
cd frontend
npm install
npm run dev
```

Сайт локально откроется на `http://localhost:3000`.

Проверка в браузере: должна открыться витрина с 6 товарами.  
(Кнопка «Заказать» снизу появится только внутри Telegram — это нормально.)

---

## 2. Проброс HTTPS-туннеля

Telegram принимает только **публичный HTTPS**-адрес.

### Вариант A — cloudflared

```bash
cloudflared tunnel --url http://localhost:3000
```

Скопируйте выданный URL, например:  
`https://random-words.trycloudflare.com`

### Вариант B — ngrok

```bash
ngrok http 3000
```

Скопируйте HTTPS-адрес из панели ngrok.

---

## 3. Настройка и запуск бота

```bash
cd bot
python -m venv .venv
```

**Windows (PowerShell):**

```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

**macOS / Linux:**

```bash
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Откройте файл **`bot/.env`** (именно его читает бот) и заполните:

```env
BOT_TOKEN=123456:ABC-ваш_токен_от_BotFather
WEBAPP_URL=https://ваш-адрес-из-туннеля
```

Запуск:

```bash
python main.py
```

Бот сам находит `bot/.env`, даже если команду запустили из другой папки.

---

## 4. Проверка в Telegram

1. Найдите своего бота в Telegram.
2. Отправьте `/start`.
3. Нажмите кнопку **«Открыть магазин»** (обычная клавиатура снизу).
4. Добавьте товары, нажмите синюю кнопку **«Заказать карточки на … тг»**.
5. Mini App закроется, а в чат придёт сообщение с заказом.

> Важно: `WebApp.sendData` работает только если Mini App открыт через кнопку в **ReplyKeyboardMarkup** — именно так и сделано в боте.

---

## Если туннель сменил адрес

Quick-туннель (cloudflared / ngrok) при каждом новом запуске может выдать **новую** ссылку.

1. Скопируйте новый HTTPS-адрес из окна туннеля.
2. Вставьте его в `bot/.env` в строку `WEBAPP_URL=...`
3. Перезапустите бота (`python main.py`).
4. В Telegram снова отправьте `/start` — появится кнопка с новой ссылкой.

Пока фронтенд (`npm run dev`) и туннель работают без перезапуска, ссылку менять не нужно.

---

## Полезные команды

| Где        | Команда            | Зачем                |
|------------|--------------------|----------------------|
| `frontend` | `npm run dev`      | Локальная разработка |
| `frontend` | `npm run build`    | Сборка для продакшена |
| `bot`      | `python main.py`   | Запуск бота          |

---

## Если что-то не работает

- **Бот пишет про WEBAPP_URL** — проверьте именно `bot/.env` и перезапустите бота.
- **Кнопка магазина не открывается** — URL должен начинаться с `https://`.
- **Заказ не приходит** — откройте магазин именно через кнопку бота, а не по прямой ссылке.
- **Туннель сменил адрес** — см. раздел выше.
