"""SQLite connection and initialization utilities."""

from contextlib import contextmanager
from pathlib import Path
import sqlite3
from typing import Iterator, Optional

from . import config
from .seed_data import seed_initial_metadata

SCHEMA_PATH = Path(__file__).resolve().parent / "schema.sql"


@contextmanager
def get_connection(db_path: Optional[str] = None) -> Iterator[sqlite3.Connection]:
    """Yield a configured SQLite connection and close it cleanly on exit."""
    target = db_path or config.DB_PATH
    Path(target).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(target, timeout=15.0)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = WAL;")
        yield conn
    finally:
        conn.close()


def init_db(db_path: Optional[str] = None) -> None:
    """Apply schema.sql and idempotently seed categories and dynamic criteria."""
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    with get_connection(db_path) as conn:
        conn.executescript(schema_sql)
        cols = {r["name"] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
        if "onboarding_answers_json" not in cols:
            conn.execute(
                "ALTER TABLE users ADD COLUMN onboarding_answers_json TEXT NOT NULL DEFAULT '{}'"
            )
        seed_initial_metadata(conn)
        conn.commit()
