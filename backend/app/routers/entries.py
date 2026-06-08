from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlmodel import Session, desc, select

from app.config import RATE_LIMIT_CREATE_ENTRY
from app.database import get_session
from app.deps import get_current_user
from app.limiter import limiter
from app.llm import classify_mood
from app.models import (
    JournalEntry,
    JournalEntryCreate,
    JournalEntryRead,
    JournalEntryUpdate,
    User,
)

router = APIRouter(prefix="/entries", tags=["entries"])


@router.post("/", response_model=JournalEntryRead, status_code=status.HTTP_201_CREATED)
@limiter.limit(RATE_LIMIT_CREATE_ENTRY)
async def create_entry(
    request: Request,
    entry_in: JournalEntryCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> JournalEntry:
    mood = entry_in.mood
    if mood is None:
        mood = await classify_mood(entry_in.title, entry_in.content)
    entry = JournalEntry.model_validate(
        entry_in,
        update={"user_id": current_user.id, "mood": mood},
    )
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return entry


@router.get("/", response_model=List[JournalEntryRead])
def list_entries(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
    start_date: Optional[datetime] = Query(default=None),
    end_date: Optional[datetime] = Query(default=None),
    limit: int = Query(default=20, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    q: Optional[str] = Query(default=None, min_length=1),
) -> list[JournalEntry]:
    statement = select(JournalEntry).where(JournalEntry.user_id == current_user.id)

    if start_date is not None:
        statement = statement.where(JournalEntry.created_at >= start_date)
    if end_date is not None:
        statement = statement.where(JournalEntry.created_at <= end_date)
    if q is not None:
        like_q = f"%{q}%"
        statement = statement.where(
            (JournalEntry.title.ilike(like_q)) | (JournalEntry.content.ilike(like_q))
        )

    statement = statement.order_by(desc(JournalEntry.created_at)).offset(offset).limit(limit)
    return list(session.exec(statement).all())


@router.get("/{entry_id}", response_model=JournalEntryRead)
def get_entry(
    entry_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> JournalEntry:
    entry = session.get(JournalEntry, entry_id)
    if entry is None or entry.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entry not found")
    return entry


@router.patch("/{entry_id}", response_model=JournalEntryRead)
def update_entry(
    entry_id: int,
    entry_in: JournalEntryUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> JournalEntry:
    entry = session.get(JournalEntry, entry_id)
    if entry is None or entry.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entry not found")

    update_data = entry_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(entry, key, value)

    entry.updated_at = datetime.utcnow()
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return entry


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_entry(
    entry_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> Response:
    entry = session.get(JournalEntry, entry_id)
    if entry is None or entry.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entry not found")

    session.delete(entry)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
