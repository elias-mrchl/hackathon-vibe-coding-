"""Entrypoint for `python3 -m project.server`."""

from . import db, seed_data
from .main import main

if __name__ == "__main__":
    db.init_db()
    with db.get_connection() as conn:
        seed_data.seed_demo_universities(conn)
        conn.commit()
    main()

