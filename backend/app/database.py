import sqlite3
from typing import Generator

from sqlmodel import Session, SQLModel, create_engine

DATABASE_URL = "sqlite:///journal.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


def _ensure_sqlite_user_id_column() -> None:
    with sqlite3.connect("journal.db") as conn:
        cur = conn.cursor()
        columns = cur.execute("PRAGMA table_info(journalentry)").fetchall()
        if any(col[1] == "user_id" for col in columns):
            return

        cur.execute("ALTER TABLE journalentry ADD COLUMN user_id INTEGER")
        cur.execute("CREATE INDEX IF NOT EXISTS ix_journalentry_user_id ON journalentry(user_id)")
        conn.commit()


def init_db() -> None:
    SQLModel.metadata.create_all(engine)
    _ensure_sqlite_user_id_column()


def get_session() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
