from __future__ import annotations

import pytest

from app.validators import extract_and_validate_email


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("ivan.petrov@example.com", "ivan.petrov@example.com"),
        ("  User+Tag@Sub.Domain.ORG  ", "user+tag@sub.domain.org"),
        ("a_b-c@mail.ru", "a_b-c@mail.ru"),
        ("test123@gmail.com\n", "test123@gmail.com"),
    ],
)
def test_valid_emails_are_normalized(raw: str, expected: str) -> None:
    assert extract_and_validate_email(raw) == expected


@pytest.mark.parametrize(
    "raw",
    [
        None,
        "",
        "   ",
        "plain-text",
        "мой email: test@example.com",
        "two@@example.com",
        ".leading@example.com",
        "trailing.@example.com",
        "double..dot@example.com",
        "user@localhost",
        "user@domain.c",
        "почта@домен.рф",
        f"{'a' * 65}@example.com",
        f"a@{'b' * 250}.com",
    ],
)
def test_invalid_emails_return_none(raw: str | None) -> None:
    assert extract_and_validate_email(raw) is None
