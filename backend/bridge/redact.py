"""Removes secrets from anything the bridge sends off the laptop (SPEC.md section 5, Redaction).

Every `RunEvent.text` and `RunEvent.args` value goes through here before it is posted.
"""

from __future__ import annotations


def redact_text(text: str) -> str:
    """Return `text` with secrets replaced by a `[REDACTED:<kind>]` marker.

    Covers xAI keys (`xai-...`), `Bearer ...` tokens, `.env`-style `NAME=value` lines whose
    name looks secret (KEY, TOKEN, SECRET, PASSWORD, ...), PEM private-key blocks, and common
    API-key shapes (OpenAI `sk-...`, Anthropic `sk-ant-...`, GitHub `ghp_...`, AWS `AKIA...`,
    Slack `xox?-...`, Langfuse `sk-lf-...`/`pk-lf-...`). Idempotent: redacting twice changes nothing.
    """
    raise NotImplementedError


def redact_args(args: dict[str, object]) -> dict[str, object]:
    """Return a deep copy of tool-call `args` with every string value passed through `redact_text`.

    Recurses into nested dicts and lists. Values under secret-looking keys (e.g. `api_key`,
    `token`, `password`) are replaced entirely. Never mutates the input.
    """
    raise NotImplementedError
