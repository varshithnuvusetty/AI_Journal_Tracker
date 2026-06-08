from __future__ import annotations

import json
from datetime import date, datetime, time, timedelta
from typing import List, Tuple

from fastapi import APIRouter, Depends, Request, status
from sqlmodel import Session, desc, select

from app.config import RATE_LIMIT_INSIGHTS
from app.database import get_session
from app.deps import get_current_user
from app.limiter import limiter
from app.llm import analyze_week
from app.models import JournalEntry, User, WeeklyInsight, WeeklySummary

router = APIRouter(prefix="/insights", tags=["insights"])


def _week_bounds(reference: date) -> Tuple[date, date]:
    monday = reference - timedelta(days=reference.weekday())
    sunday = monday + timedelta(days=6)
    return monday, sunday


def _entries_in_range(
    session: Session, user_id: int, start: date, end: date
) -> List[JournalEntry]:
    start_dt = datetime.combine(start, time.min)
    end_dt = datetime.combine(end, time.max)
    statement = (
        select(JournalEntry)
        .where(JournalEntry.user_id == user_id)
        .where(JournalEntry.created_at >= start_dt)
        .where(JournalEntry.created_at <= end_dt)
        .order_by(JournalEntry.created_at)
    )
    return list(session.exec(statement).all())


def _summary_to_insight(summary: WeeklySummary, is_current: bool) -> WeeklyInsight:
    try:
        themes = json.loads(summary.themes) if summary.themes else []
    except json.JSONDecodeError:
        themes = []
    return WeeklyInsight(
        week_start=summary.week_start,
        week_end=summary.week_end,
        entry_count=summary.entry_count,
        gist=summary.gist,
        overall_sentiment=summary.overall_sentiment,
        sentiment_score=summary.sentiment_score,
        themes=themes if isinstance(themes, list) else [],
        is_current_week=is_current,
        cached=True,
        model=summary.model,
        generated_at=summary.created_at,
    )


def _result_to_insight(
    result: dict,
    week_start: date,
    week_end: date,
    entry_count: int,
    is_current: bool,
) -> WeeklyInsight:
    return WeeklyInsight(
        week_start=week_start,
        week_end=week_end,
        entry_count=entry_count,
        gist=result["gist"],
        overall_sentiment=result["overall_sentiment"],
        sentiment_score=result["sentiment_score"],
        themes=result.get("themes", []) or [],
        is_current_week=is_current,
        cached=False,
        model=result.get("model"),
        generated_at=datetime.utcnow(),
    )


@router.get("/weekly/current", response_model=WeeklyInsight)
@limiter.limit(RATE_LIMIT_INSIGHTS)
async def get_current_week_insight(
    request: Request,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> WeeklyInsight:
    today = date.today()
    week_start, _ = _week_bounds(today)
    entries = _entries_in_range(session, current_user.id, week_start, today)
    result = await analyze_week(entries)
    return _result_to_insight(
        result,
        week_start=week_start,
        week_end=today,
        entry_count=len(entries),
        is_current=True,
    )


@router.get("/weekly/last", response_model=WeeklyInsight)
@limiter.limit(RATE_LIMIT_INSIGHTS)
async def get_last_week_insight(
    request: Request,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> WeeklyInsight:
    today = date.today()
    this_monday, _ = _week_bounds(today)
    last_week_start = this_monday - timedelta(days=7)
    last_week_end = this_monday - timedelta(days=1)

    cached = session.exec(
        select(WeeklySummary)
        .where(WeeklySummary.user_id == current_user.id)
        .where(WeeklySummary.week_start == last_week_start)
    ).first()
    if cached is not None:
        return _summary_to_insight(cached, is_current=False)

    entries = _entries_in_range(
        session, current_user.id, last_week_start, last_week_end
    )
    result = await analyze_week(entries)

    summary = WeeklySummary(
        user_id=current_user.id,
        week_start=last_week_start,
        week_end=last_week_end,
        entry_count=len(entries),
        gist=result["gist"],
        overall_sentiment=result["overall_sentiment"],
        sentiment_score=result["sentiment_score"],
        themes=json.dumps(result.get("themes", []) or []),
        model=result.get("model", ""),
    )
    session.add(summary)
    session.commit()
    session.refresh(summary)
    return _summary_to_insight(summary, is_current=False)


@router.get("/weekly", response_model=List[WeeklyInsight])
def list_weekly_insights(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
    limit: int = 20,
    offset: int = 0,
) -> List[WeeklyInsight]:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)
    statement = (
        select(WeeklySummary)
        .where(WeeklySummary.user_id == current_user.id)
        .order_by(desc(WeeklySummary.week_start))
        .offset(offset)
        .limit(limit)
    )
    rows = session.exec(statement).all()
    return [_summary_to_insight(row, is_current=False) for row in rows]


@router.delete(
    "/weekly/{week_start}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_weekly_insight(
    week_start: date,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> None:
    summary = session.exec(
        select(WeeklySummary)
        .where(WeeklySummary.user_id == current_user.id)
        .where(WeeklySummary.week_start == week_start)
    ).first()
    if summary is not None:
        session.delete(summary)
        session.commit()
    return None
