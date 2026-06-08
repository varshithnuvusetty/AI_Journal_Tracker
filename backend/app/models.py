from datetime import date, datetime
from typing import List, Optional

from sqlmodel import Field, Relationship, SQLModel, UniqueConstraint


class UserBase(SQLModel):
    username: str = Field(index=True, unique=True, min_length=3, max_length=50)


class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    entries: List["JournalEntry"] = Relationship(back_populates="owner")


class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


class UserRead(UserBase):
    id: int
    created_at: datetime


class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


class JournalEntryBase(SQLModel):
    title: str = Field(index=True, min_length=1, max_length=200)
    content: str = Field(min_length=1)
    mood: Optional[str] = Field(default=None, max_length=50)


class JournalEntry(JournalEntryBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    owner: Optional[User] = Relationship(back_populates="entries")


class JournalEntryCreate(JournalEntryBase):
    pass


class JournalEntryUpdate(SQLModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    content: Optional[str] = Field(default=None, min_length=1)
    mood: Optional[str] = Field(default=None, max_length=50)


class JournalEntryRead(JournalEntryBase):
    id: int
    created_at: datetime
    updated_at: datetime


class WeeklySummary(SQLModel, table=True):
    __table_args__ = (
        UniqueConstraint("user_id", "week_start", name="uq_weekly_summary_user_week"),
    )

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    week_start: date = Field(index=True)
    week_end: date
    entry_count: int
    gist: str
    overall_sentiment: str
    sentiment_score: float
    themes: str
    model: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class WeeklyInsight(SQLModel):
    week_start: date
    week_end: date
    entry_count: int
    gist: str
    overall_sentiment: str
    sentiment_score: float
    themes: List[str]
    is_current_week: bool
    cached: bool
    model: Optional[str] = None
    generated_at: Optional[datetime] = None
