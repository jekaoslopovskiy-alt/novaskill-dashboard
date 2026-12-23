from __future__ import annotations

from datetime import datetime, timezone
from unittest.mock import MagicMock

from gspread.exceptions import WorksheetNotFound

from app.sheets import SHEET_HEADERS, SheetWriter


def test_creates_headers_and_appends_row_on_empty_sheet() -> None:
    worksheet = MagicMock()
    worksheet.row_values.return_value = []

    spreadsheet = MagicMock()
    spreadsheet.worksheet.return_value = worksheet

    client = MagicMock()
    client.open_by_key.return_value = spreadsheet

    writer = SheetWriter("sheet-id", "Задача 2", client=client)
    ts = writer.append_email(
        "user@example.com",
        42,
        "@user",
        now=datetime(2026, 12, 23, 10, 15, 0, tzinfo=timezone.utc),
    )

    assert ts == "2026-12-23 13:15:00"
    assert worksheet.append_row.call_count == 2
    first_call_row = worksheet.append_row.call_args_list[0].args[0]
    second_call_row = worksheet.append_row.call_args_list[1].args[0]
    assert first_call_row == SHEET_HEADERS
    assert second_call_row == ["2026-12-23 13:15:00", "user@example.com", "42", "@user"]


def test_does_not_duplicate_headers_when_already_present() -> None:
    worksheet = MagicMock()
    worksheet.row_values.return_value = SHEET_HEADERS

    spreadsheet = MagicMock()
    spreadsheet.worksheet.return_value = worksheet

    client = MagicMock()
    client.open_by_key.return_value = spreadsheet

    writer = SheetWriter("sheet-id", "Задача 2", client=client)
    writer.append_email(
        "second@example.com",
        99,
        "Иван Петров",
        now=datetime(2026, 12, 23, 11, 0, 0, tzinfo=timezone.utc),
    )

    assert worksheet.append_row.call_count == 1
    assert worksheet.append_row.call_args.args[0] == [
        "2026-12-23 14:00:00",
        "second@example.com",
        "99",
        "Иван Петров",
    ]


def test_creates_missing_worksheet_before_writing() -> None:
    worksheet = MagicMock()
    worksheet.row_values.return_value = []

    spreadsheet = MagicMock()
    spreadsheet.worksheet.side_effect = WorksheetNotFound("Задача 2")
    spreadsheet.add_worksheet.return_value = worksheet

    client = MagicMock()
    client.open_by_key.return_value = spreadsheet

    writer = SheetWriter("sheet-id", "Задача 2", client=client)
    writer.append_email(
        "newtab@example.com",
        7,
        "@newtab",
        now=datetime(2026, 12, 23, 12, 0, 0, tzinfo=timezone.utc),
    )

    spreadsheet.add_worksheet.assert_called_once()
    assert spreadsheet.add_worksheet.call_args.kwargs["title"] == "Задача 2"
    assert worksheet.append_row.call_count == 2
