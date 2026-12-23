"""Telegram bot entry point (aiogram v3) that logs emails into Google Sheets."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

from aiogram import Bot, Dispatcher, F, Router
from aiogram.filters import Command, CommandStart
from aiogram.types import Message

from app.config import BotSettings, load_settings
from app.sheets import AppsScriptWriter, EmailWriter, SheetWriter
from app.validators import extract_and_validate_email

logger = logging.getLogger("novaskill_bot")


def format_user_display(message: Message) -> str:
    user = message.from_user
    if user is None:
        return "неизвестный пользователь"
    if user.username:
        return f"@{user.username}"
    parts = [part for part in (user.first_name, user.last_name) if part]
    return " ".join(parts) if parts else f"id:{user.id}"


def build_writer(settings: BotSettings) -> EmailWriter:
    if settings.backend == "apps_script":
        assert settings.apps_script_url is not None
        return AppsScriptWriter(
            webhook_url=settings.apps_script_url,
            secret=settings.apps_script_secret,
            timeout_sec=settings.webhook_timeout_sec,
        )
    assert settings.google_sheet_id is not None
    return SheetWriter(
        spreadsheet_id=settings.google_sheet_id,
        worksheet_name=settings.google_sheet_tab,
        service_account_info=settings.service_account_info,
        service_account_file=settings.service_account_file,
    )


def create_router(sheet_writer: EmailWriter, tab_name: str) -> Router:
    router = Router(name="email_collector")

    @router.message(CommandStart())
    async def handle_start(message: Message) -> None:
        await message.answer(
            "Отправьте ваш email одним сообщением — я сохраню его в Google Таблицу "
            f"на лист «{tab_name}».\n\n"
            "Пример: ivan.petrov@example.com"
        )

    @router.message(Command("help"))
    async def handle_help(message: Message) -> None:
        await message.answer(
            "Пришлите один корректный email-адрес в латинице без лишнего текста "
            "(например, ivan.petrov@example.com). Бот проверит формат и добавит новую строку "
            f"на лист «{tab_name}»."
        )

    @router.message(F.text)
    async def handle_text(message: Message) -> None:
        email = extract_and_validate_email(message.text)
        if email is None:
            await message.answer(
                "Не удалось распознать email: адрес не соответствует формату или содержит "
                "лишний текст. Отправьте только email, например: ivan.petrov@example.com."
            )
            return

        user_id = message.from_user.id if message.from_user is not None else 0
        user_display = format_user_display(message)

        try:
            timestamp = await asyncio.to_thread(
                sheet_writer.append_email,
                email,
                user_id,
                user_display,
            )
        except Exception as exc:
            logger.exception("Failed to append email to Google Sheet: %s", type(exc).__name__)
            await message.answer(
                "Не удалось записать email в Google Таблицу: ошибка доступа к веб-приложению "
                "или сети. Проверьте URL развёртывания и повторите попытку позже."
            )
            return

        await message.answer(
            f"Готово: адрес {email} сохранён на лист «{tab_name}» ({timestamp} МСК)."
        )

    @router.message()
    async def handle_non_text(message: Message) -> None:
        await message.answer(
            "Не удалось прочитать email: получено не текстовое сообщение. "
            "Отправьте адрес текстом, например: ivan.petrov@example.com."
        )

    return router


async def run_bot() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    settings = load_settings()
    sheet_writer = build_writer(settings)

    bot = Bot(token=settings.telegram_bot_token)
    dp = Dispatcher()
    dp.include_router(create_router(sheet_writer, settings.google_sheet_tab))

    logger.info(
        "Bot started (%s backend), writing incoming emails to tab '%s'",
        settings.backend,
        settings.google_sheet_tab,
    )
    try:
        await dp.start_polling(bot, allowed_updates=dp.resolve_used_update_types())
    finally:
        await bot.session.close()


def main() -> Any:
    asyncio.run(run_bot())


if __name__ == "__main__":
    main()
