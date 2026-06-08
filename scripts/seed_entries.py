"""Seed fake journal entries across different dates and moods.

Run from the project root so the relative SQLite path (journal.db) resolves:

    python scripts/seed_entries.py [username]

Inserts entries directly through the backend models so we can set custom
`created_at` dates (the API assigns the timestamp automatically). Intended for
local demo/QA data only.
"""

import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from sqlmodel import Session, select  # noqa: E402

from app.database import engine, init_db  # noqa: E402
from app.models import JournalEntry, User  # noqa: E402

DEFAULT_USERNAME = "varshith"

# (day_offset_from_today, mood, title, content)
# Negative offsets place entries on past dates spread across recent weeks.
SEED_ENTRIES = [
    (0, "happy", "Great start", "Knocked out my todo list and felt genuinely upbeat all day."),
    (-1, "tired", "Long day", "Back-to-back meetings drained me; logging off early to recharge."),
    (-2, "excited", "Shipped a feature", "The mood calendar went live and the team loved the colors."),
    (-3, "calm", "Quiet evening", "Read a book with tea, no screens. A peaceful, slow night."),
    (-4, "anxious", "Deadline looming", "Worried about the review tomorrow; mind kept racing."),
    (-5, "grateful", "Good friends", "Caught up with old friends over dinner. Felt thankful."),
    (-6, "reflective", "Looking back", "Spent time journaling about the past quarter and lessons learned."),
    (-7, "frustrated", "Bug hunt", "Chased a flaky test for hours before finding the root cause."),
    (-9, "hopeful", "New plans", "Sketched out next month's goals and felt optimistic."),
    (-11, "sad", "Missing home", "A bit homesick today; the rain didn't help the mood."),
    (-13, "neutral", "Routine day", "Nothing remarkable, just steady work and a walk."),
    (-15, "angry", "Blocked again", "Third deployment failure in a row. Patience completely gone."),
    (-18, "calm", "Weekend reset", "Cleaned the apartment, cooked, and relaxed. Centered again."),
    (-21, "excited", "Concert night", "Saw a live show with friends. Energy was incredible."),
    (-25, "grateful", "Health check", "Doctor said everything looks great. Relieved and thankful."),
    (-28, "happy", "Sunny morning", "Coffee on the balcony in the sun. Simple joy."),
    (-32, "reflective", "Month in review", "Thought about how much has changed since last month."),
    (-37, "tired", "Travel day", "Long flights and layovers. Exhausted but glad to arrive."),
]


def seed(username: str) -> None:
    init_db()
    now = datetime.now()

    with Session(engine) as session:
        user = session.exec(select(User).where(User.username == username)).first()
        if user is None:
            raise SystemExit(
                f"User '{username}' not found. Register the user first, then re-run."
            )

        created = 0
        for day_offset, mood, title, content in SEED_ENTRIES:
            # Anchor at local noon to avoid date shifts when the UI converts to local.
            ts = (now + _days(day_offset)).replace(
                hour=12, minute=0, second=0, microsecond=0
            )
            entry = JournalEntry(
                title=title,
                content=content,
                mood=mood,
                user_id=user.id,
                created_at=ts,
                updated_at=ts,
            )
            session.add(entry)
            created += 1

        session.commit()
        print(f"Seeded {created} entries for user '{username}'.")


def _days(n: int):
    from datetime import timedelta

    return timedelta(days=n)


if __name__ == "__main__":
    seed(sys.argv[1] if len(sys.argv) > 1 else DEFAULT_USERNAME)
