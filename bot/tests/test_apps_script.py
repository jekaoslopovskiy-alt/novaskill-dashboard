from __future__ import annotations

from datetime import datetime, timezone
from unittest.mock import MagicMock

import pytest

from app.config import load_settings
from app.sheets import AppsScriptWriter


def test_apps_script_writer_posts_payload_and_returns_timestamp() -> None:
    response = MagicMock()
    response.json.return_value = {
        "ok": True,
        "timestamp": "2026-12-23 16:30:00",
        "email": "user@example.com",
    }
    session = MagicMock()
    session.post.return_value = response

    writer = AppsScriptWriter(
        "https://script.google.com/macros/s/test/exec",
        secret="s3cr3t",
        session=session,
    )
    ts = writer.append_email(
        "user@example.com",
        101,
        "@tester",
        now=datetime(2026, 12, 23, 13, 30, 0, tzinfo=timezone.utc),
    )

    assert ts == "2026-12-23 16:30:00"
    session.post.assert_called_once()
    call_kwargs = session.post.call_args.kwargs
    assert call_kwargs["allow_redirects"] is True
    assert call_kwargs["json"] == {
        "email": "user@example.com",
        "user_id": "101",
        "user_display": "@tester",
        "secret": "s3cr3t",
    }


def test_apps_script_writer_raises_on_non_json_login_page() -> None:
    response = MagicMock()
    response.json.side_effect = ValueError("not json")
    session = MagicMock()
    session.post.return_value = response

    writer = AppsScriptWriter("https://script.google.com/macros/s/test/exec", session=session)
    with pytest.raises(RuntimeError, match="не JSON"):
        writer.append_email("user@example.com", 1, "@tester")


def test_apps_script_writer_raises_on_ok_false() -> None:
    response = MagicMock()
    response.json.return_value = {"ok": False, "error": "Неверный секретный ключ"}
    session = MagicMock()
    session.post.return_value = response

    writer = AppsScriptWriter("https://script.google.com/macros/s/test/exec", session=session)
    with pytest.raises(RuntimeError, match="Неверный секретный ключ"):
        writer.append_email("user@example.com", 1, "@tester")


def test_apps_script_rejects_http_url() -> None:
    with pytest.raises(ValueError, match="https://"):
        AppsScriptWriter("http://example.com/exec")


def test_load_settings_prefers_apps_script(tmp_path, monkeypatch) -> None:
    env_file = tmp_path / ".env"
    env_file.write_text(
        "TELEGRAM_BOT_TOKEN=123:ABC\n"
        "GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/demo/exec\n"
        "GOOGLE_SHEET_TAB=Задача 2\n",
        encoding="utf-8",
    )
    monkeypatch.delenv("TELEGRAM_BOT_TOKEN", raising=False)
    monkeypatch.delenv("GOOGLE_APPS_SCRIPT_URL", raising=False)
    monkeypatch.delenv("GOOGLE_APPS_SCRIPT_SECRET", raising=False)

    settings = load_settings(env_path=env_file)
    assert settings.backend == "apps_script"
    assert settings.apps_script_url == "https://script.google.com/macros/s/demo/exec"
    assert settings.google_sheet_tab == "Задача 2"
