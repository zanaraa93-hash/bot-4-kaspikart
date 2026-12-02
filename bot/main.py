"""
KaspiKart — Telegram-бот для приёма заказов из Mini App.
"""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Any

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    KeyboardButton,
    Message,
    ReplyKeyboardMarkup,
    WebAppInfo,
)
from dotenv import load_dotenv

# Всегда читаем .env рядом с этим файлом (bot/.env),
# даже если бот запустили из другой папки.
BOT_DIR = Path(__file__).resolve().parent
load_dotenv(BOT_DIR / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("kaspikart-bot")

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
WEBAPP_URL = os.getenv("WEBAPP_URL", "").strip()

def build_welcome_text(first_name: str, user_id: int | str) -> str:
    return (
        f"👋 Привет, <b>{first_name}</b>!\n"
        f"Ваш ID: <code>{user_id}</code>\n\n"
        "Добро пожаловать в <b>KaspiKart</b>!\n\n"
        "Мы делаем продающие карточки товаров для <b>Kaspi</b> "
        "и <b>Instagram</b> — буквально за 1 минуту.\n\n"
        "Нажмите кнопку ниже, выберите товары в магазине "
        "и оформите заказ. Наш менеджер свяжется с вами."
    )


def format_price(value: int | float) -> str:
    """Форматирует цену с пробелами между тысячами."""
    return f"{int(value):,}".replace(",", " ")


def build_shop_keyboard(webapp_url: str) -> ReplyKeyboardMarkup:
    """Обычная Reply-клавиатура с кнопкой Mini App (обязательно для sendData)."""
    return ReplyKeyboardMarkup(
        keyboard=[
            [
                KeyboardButton(
                    text="Открыть магазин",
                    web_app=WebAppInfo(url=webapp_url),
                )
            ]
        ],
        resize_keyboard=True,
    )


def build_order_message(
    payload: dict[str, Any],
    *,
    user_name: str,
    user_id: int | str,
) -> str:
    items = payload.get("items") or []

    lines: list[str] = [
        "<b>Ваш заказ принят! 🎉</b>",
        "",
        f"<b>Заказ от:</b> {user_name} (ID: {user_id})",
        "",
        "<b>Выбранные позиции:</b>",
    ]

    for item in items:
        name = item.get("name", "Товар")
        quantity = int(item.get("quantity", 0))
        price = int(item.get("price", 0))
        lines.append(
            f"• {name} — {quantity} шт. ({format_price(price)} тг)"
        )

    total_count = int(payload.get("total_count", 0))
    total_price = int(payload.get("total_price", 0))

    lines.extend(
        [
            "",
            f"<b>Всего карточек:</b> {total_count} шт.",
            f"<b>Итого к оплате:</b> {format_price(total_price)} тг",
            "",
            "Наш менеджер свяжется с вами для создания карточек.",
        ]
    )
    return "\n".join(lines)


async def cmd_start(message: Message) -> None:
    if not WEBAPP_URL:
        await message.answer(
            "⚠️ Mini App ещё не настроен. Укажите WEBAPP_URL в файле .env"
        )
        return

    first_name = "друг"
    user_id: int | str = "—"
    if message.from_user:
        first_name = message.from_user.first_name or "друг"
        user_id = message.from_user.id

    await message.answer(
        build_welcome_text(first_name, user_id),
        parse_mode="HTML",
        reply_markup=build_shop_keyboard(WEBAPP_URL),
    )


async def handle_webapp_data(message: Message) -> None:
    raw = message.web_app_data.data if message.web_app_data else ""

    # Имя и ID всегда из Telegram-сообщения — так надёжнее, чем JSON из Mini App
    user_name = "Клиент из Telegram"
    user_id: int | str = "—"
    username = ""
    if message.from_user:
        user_name = message.from_user.first_name or "Клиент из Telegram"
        user_id = message.from_user.id
        username = message.from_user.username or ""

    try:
        payload = json.loads(raw)
        if not isinstance(payload, dict):
            raise ValueError("Ожидался JSON-объект заказа")

        items = payload.get("items")
        if not isinstance(items, list) or len(items) == 0:
            raise ValueError("В заказе нет позиций")

        logger.info(
            "Order from user_name=%s user_id=%s username=%s",
            user_name,
            user_id,
            username,
        )
        text = build_order_message(
            payload,
            user_name=user_name,
            user_id=user_id,
        )
        await message.answer(text, parse_mode="HTML")
    except (json.JSONDecodeError, TypeError, ValueError, KeyError) as exc:
        logger.exception("Некорректные данные из Mini App: %s | raw=%r", exc, raw)
        await message.answer(
            "😕 Не удалось прочитать заказ. "
            "Откройте магазин ещё раз и попробуйте оформить заказ заново."
        )


def create_dispatcher() -> Dispatcher:
    dp = Dispatcher()
    dp.message.register(cmd_start, CommandStart())
    dp.message.register(handle_webapp_data, F.web_app_data)
    return dp


async def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError(
            "Не задан BOT_TOKEN. Скопируйте .env.example в .env и укажите токен."
        )

    bot = Bot(token=BOT_TOKEN)
    dp = create_dispatcher()
    logger.info("KaspiKart bot started")
    await dp.start_polling(bot)


if __name__ == "__main__":
    import asyncio

    asyncio.run(main())
