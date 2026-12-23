"""Strict email extraction and normalization helpers."""

from __future__ import annotations

import re

MAX_EMAIL_LENGTH = 254
MAX_LOCAL_LENGTH = 64

_EMAIL_PATTERN = re.compile(
    r"^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+"
    r"(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*"
    r"@"
    r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+"
    r"[A-Za-z]{2,63}$"
)


def extract_and_validate_email(raw_text: str | None) -> str | None:
    """Validate and normalize a plain-text email message.

    Returns a lowercase trimmed email address or None if invalid.
    """
    if not raw_text:
        return None

    candidate = raw_text.strip()
    if not candidate or len(candidate) > MAX_EMAIL_LENGTH:
        return None

    if any(ch.isspace() for ch in candidate):
        return None

    if candidate.count("@") != 1:
        return None

    local_part, _domain_part = candidate.split("@", 1)
    if not local_part or len(local_part) > MAX_LOCAL_LENGTH:
        return None

    if not _EMAIL_PATTERN.match(candidate):
        return None

    return candidate.lower()
