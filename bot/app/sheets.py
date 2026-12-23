"""Google Sheets writers: Apps Script Web App (default) and gspread service account."""

from __future__ import annotations

import threading
from datetime import datetime
from pathlib import Path
from typing import Any, Protocol
from zoneinfo import ZoneInfo

import gspread
import requests
from gspread.exceptions import WorksheetNotFound

SHEET_HEADERS = ["Дата и время (МСК)", "Email", "Telegram ID", "Username / Имя"]
MOSCOW_TZ = ZoneInfo("Europe/Moscow")
DEFAULT_ROWS = 200
DEFAULT_COLS = len(SHEET_HEADERS)
DEFAULT_TIMEOUT_SEC = 20.0


class EmailWriter(Protocol):
    def append_email(
        self,
        email: str,
        user_id: int,
        user_display: str,
        *,
        now: datetime | None = None,
    ) -> str: ...


class AppsScriptWriter:
    """Posts validated emails to a deployed Google Apps Script Web App."""

    def __init__(
        self,
        webhook_url: str,
        *,
        secret: str | None = None,
        timeout_sec: float = DEFAULT_TIMEOUT_SEC,
        session: requests.Session | None = None,
    ) -> None:
        if not webhook_url.startswith("https://"):
            raise ValueError("URL Apps Script должен начинаться с https://.")
        self._webhook_url = webhook_url
        self._secret = secret
        self._timeout_sec = timeout_sec
        self._session = session or requests.Session()

    def append_email(
        self,
        email: str,
        user_id: int,
        user_display: str,
        *,
        now: datetime | None = None,
    ) -> str:
        """Send email payload to Apps Script and return the formatted Moscow timestamp."""
        fallback_ts = (now or datetime.now(tz=MOSCOW_TZ)).astimezone(MOSCOW_TZ).strftime(
            "%Y-%m-%d %H:%M:%S"
        )
        payload: dict[str, Any] = {
            "email": email,
            "user_id": str(user_id),
            "user_display": user_display,
        }
        if self._secret:
            payload["secret"] = self._secret

        response = self._session.post(
            self._webhook_url,
            json=payload,
            timeout=self._timeout_sec,
            allow_redirects=True,
        )
        response.raise_for_status()

        try:
            data = response.json()
        except ValueError as exc:
            raise RuntimeError(
                "Apps Script вернул не JSON (возможно, при развёртывании не выбран доступ «Все»)."
            ) from exc

        if not isinstance(data, dict) or not data.get("ok"):
            error_detail = data.get("error", "неизвестная ошибка") if isinstance(data, dict) else "пустой ответ"
            raise RuntimeError(f"Apps Script отклонил запись: {error_detail}")

        returned_ts = str(data.get("timestamp", "")).strip()
        return returned_ts or fallback_ts


class SheetWriter:
    """Thread-safe Google Sheets writer backed by gspread and a service account."""

    def __init__(
        self,
        spreadsheet_id: str,
        worksheet_name: str,
        *,
        service_account_info: dict[str, Any] | None = None,
        service_account_file: Path | None = None,
        client: gspread.Client | None = None,
    ) -> None:
        self._spreadsheet_id = spreadsheet_id
        self._worksheet_name = worksheet_name
        self._lock = threading.Lock()
        self._worksheet: gspread.Worksheet | None = None

        if client is not None:
            self._client = client
        elif service_account_info is not None:
            self._client = gspread.service_account_from_dict(service_account_info)
        elif service_account_file is not None:
            self._client = gspread.service_account(filename=str(service_account_file))
        else:
            raise ValueError(
                "Не переданы учётные данные Google Service Account для подключения к таблице."
            )

    def _get_or_create_worksheet(self) -> gspread.Worksheet:
        if self._worksheet is not None:
            return self._worksheet

        spreadsheet = self._client.open_by_key(self._spreadsheet_id)
        try:
            worksheet = spreadsheet.worksheet(self._worksheet_name)
        except WorksheetNotFound:
            worksheet = spreadsheet.add_worksheet(
                title=self._worksheet_name,
                rows=DEFAULT_ROWS,
                cols=DEFAULT_COLS,
            )

        existing_first_row = worksheet.row_values(1)
        if not existing_first_row:
            worksheet.append_row(SHEET_HEADERS, value_input_option="USER_ENTERED")

        self._worksheet = worksheet
        return worksheet

    def append_email(
        self,
        email: str,
        user_id: int,
        user_display: str,
        *,
        now: datetime | None = None,
    ) -> str:
        """Append one email entry and return the formatted Moscow timestamp."""
        timestamp = (now or datetime.now(tz=MOSCOW_TZ)).astimezone(MOSCOW_TZ).strftime(
            "%Y-%m-%d %H:%M:%S"
        )
        row = [timestamp, email, str(user_id), user_display]

        with self._lock:
            worksheet = self._get_or_create_worksheet()
            worksheet.append_row(row, value_input_option="USER_ENTERED")

        return timestamp
