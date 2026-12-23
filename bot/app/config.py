"""Environment configuration loader for the NovaSkill email collector bot."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Literal

from dotenv import load_dotenv

DEFAULT_SHEET_TAB = "Задача 2"
DEFAULT_SERVICE_ACCOUNT_FILE = "service_account.json"
DEFAULT_WEBHOOK_TIMEOUT_SEC = 20.0

StorageBackend = Literal["apps_script", "gspread"]


@dataclass(frozen=True)
class BotSettings:
    backend: StorageBackend
    telegram_bot_token: str
    google_sheet_tab: str
    apps_script_url: str | None = None
    apps_script_secret: str | None = None
    webhook_timeout_sec: float = DEFAULT_WEBHOOK_TIMEOUT_SEC
    google_sheet_id: str | None = None
    service_account_info: dict[str, Any] | None = None
    service_account_file: Path | None = None


def load_settings(env_path: Path | None = None) -> BotSettings:
    """Load and validate required environment settings.

    Prefers Google Apps Script Web App (`GOOGLE_APPS_SCRIPT_URL`) when set,
    otherwise falls back to `gspread` with a Google Cloud service account.
    """
    resolved_env = env_path if env_path is not None else Path(__file__).resolve().parent.parent / ".env"
    if resolved_env.is_file():
        load_dotenv(dotenv_path=resolved_env, encoding="utf-8")

    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        raise ValueError(
            "Не задан TELEGRAM_BOT_TOKEN. Скопируйте bot/.env.example в bot/.env и укажите токен от @BotFather."
        )

    sheet_tab = os.getenv("GOOGLE_SHEET_TAB", DEFAULT_SHEET_TAB).strip() or DEFAULT_SHEET_TAB

    apps_script_url = os.getenv("GOOGLE_APPS_SCRIPT_URL", "").strip()
    if apps_script_url:
        if not apps_script_url.startswith("https://"):
            raise ValueError(
                "GOOGLE_APPS_SCRIPT_URL должен начинаться с https:// (скопируйте URL развёртывания Apps Script Web App)."
            )
        apps_script_secret = os.getenv("GOOGLE_APPS_SCRIPT_SECRET", "").strip() or None
        return BotSettings(
            backend="apps_script",
            telegram_bot_token=token,
            google_sheet_tab=sheet_tab,
            apps_script_url=apps_script_url,
            apps_script_secret=apps_script_secret,
        )

    sheet_id = os.getenv("GOOGLE_SHEET_ID", "").strip()
    if not sheet_id:
        raise ValueError(
            "Не задан GOOGLE_APPS_SCRIPT_URL (или GOOGLE_SHEET_ID для режима gspread). "
            "Заполните bot/.env по шаблону bot/.env.example."
        )

    raw_json = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON", "").strip()
    if raw_json:
        try:
            parsed = json.loads(raw_json)
        except json.JSONDecodeError as exc:
            raise ValueError(
                f"Не удалось разобрать GOOGLE_SERVICE_ACCOUNT_JSON: {exc}. Проверьте валидность JSON-строки."
            ) from exc
        if not isinstance(parsed, dict) or not parsed.get("client_email"):
            raise ValueError(
                "GOOGLE_SERVICE_ACCOUNT_JSON не похож на ключ сервисного аккаунта: отсутствует поле client_email."
            )
        return BotSettings(
            backend="gspread",
            telegram_bot_token=token,
            google_sheet_tab=sheet_tab,
            google_sheet_id=sheet_id,
            service_account_info=parsed,
            service_account_file=None,
        )

    raw_file = os.getenv("GOOGLE_SERVICE_ACCOUNT_FILE", DEFAULT_SERVICE_ACCOUNT_FILE).strip()
    candidate = Path(raw_file)
    if not candidate.is_absolute():
        candidate = (Path(__file__).resolve().parent.parent / candidate).resolve()

    if not candidate.is_file():
        raise ValueError(
            f"Не найден файл ключа сервисного аккаунта: {candidate}. "
            "Укажите GOOGLE_APPS_SCRIPT_URL (рекомендуется) или положите JSON-ключ по этому пути."
        )

    return BotSettings(
        backend="gspread",
        telegram_bot_token=token,
        google_sheet_tab=sheet_tab,
        google_sheet_id=sheet_id,
        service_account_info=None,
        service_account_file=candidate,
    )
