"""Runtime configuration for UniSup backend."""

import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SERVER_DIR = Path(__file__).resolve().parent
CLIENT_DIR = PROJECT_ROOT / "client"
BUILD_DIR = PROJECT_ROOT / "build"
DATA_DIR = PROJECT_ROOT / "data"

DEFAULT_DB_PATH = str(DATA_DIR / "unisup.db")
DB_PATH = os.environ.get("UNISUP_DB_PATH", DEFAULT_DB_PATH)
C_LIB_PATH = os.environ.get(
    "UNISUP_C_LIB_PATH",
    str(BUILD_DIR / "libunisup_search.so"),
)

HOST = os.environ.get("UNISUP_HOST", "0.0.0.0")
PORT = int(os.environ.get("UNISUP_PORT", "8000"))
TOKEN_TTL_SECONDS = int(os.environ.get("UNISUP_TOKEN_TTL", str(7 * 24 * 3600)))
# Used by demo_seed.py (feat/n3-front): set UNISUP_DEMO_DATA=0 to disable demo data there.
DEMO_DATA = os.environ.get("UNISUP_DEMO_DATA", "1").lower() not in ("0", "false", "no")
# The key itself (GEMINI_API_KEY) is read per request; without it the tutor answers in stub mode.
# Tried in order: when one is overloaded (503) or retired (404) the next one answers.
# The "latest" alias follows Google's current flash model, so it survives retirements.
DEFAULT_GEMINI_MODELS = ("gemini-flash-latest", "gemini-3.5-flash", "gemini-3.1-flash-lite")


def parse_models(raw: str) -> tuple[str, ...]:
    names = tuple(name.strip() for name in raw.split(",") if name.strip())
    return names or DEFAULT_GEMINI_MODELS


GEMINI_MODELS = parse_models(os.environ.get("GEMINI_MODEL", ""))
DEFAULT_LANG = "en"
SUPPORTED_LANGS = (
    "bg", "cs", "da", "de", "el", "en", "es", "et",
    "fi", "fr", "ga", "hr", "hu", "it", "lt", "lv",
    "mt", "nl", "pl", "pt", "ro", "sk", "sl", "sv",
)

