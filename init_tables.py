"""Create missing VeriAudit tables in an explicitly chosen local SQLite file."""

import argparse
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine, URL

from app.models.audit import AuditLog


def initialize_schema(engine: Engine) -> None:
    """Add missing tables and indexes; never migrate or remove existing data."""
    if engine.dialect.name != "sqlite":
        raise ValueError("This initializer only supports SQLite.")

    with engine.begin() as connection:
        # Python's SQLite driver may otherwise autocommit individual DDL statements.
        connection.exec_driver_sql("BEGIN")
        connection.exec_driver_sql("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                oauth_provider TEXT NOT NULL,
                provider_user_id TEXT NOT NULL
            )
        """)
        connection.exec_driver_sql("""
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id),
                expires_at DATETIME NOT NULL
            )
        """)
        AuditLog.__table__.create(connection, checkfirst=True)


def initialize_sqlite(database: str) -> Path:
    if "://" in database or database.startswith("file:"):
        raise ValueError("Pass a local SQLite file path, not a database URL.")
    path = Path(database).expanduser()
    if path.suffix.lower() not in {".db", ".sqlite", ".sqlite3"}:
        raise ValueError("SQLite file must end in .db, .sqlite, or .sqlite3.")
    path = path.resolve()
    if not path.parent.is_dir():
        raise ValueError("The database file's parent directory must already exist.")
    if path.exists() and not path.is_file():
        raise ValueError("The database path must be a regular file.")

    # Use an explicit local URL, never the app's configured DATABASE_URL.
    engine = create_engine(URL.create("sqlite", database=str(path)))
    try:
        initialize_schema(engine)
    finally:
        engine.dispose()
    return path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", required=True, help="Local SQLite file to initialize")
    args = parser.parse_args()
    try:
        path = initialize_sqlite(args.db)
    except ValueError as error:
        parser.error(str(error))
    print(f"Local SQLite tables ready: {path}")


if __name__ == "__main__":
    main()
