from __future__ import annotations

import json
import re
from typing import Sequence

import httpx
from fastapi import HTTPException, status

from app.config import GEMINI_API_KEY, GEMINI_MODEL, GEMINI_TIMEOUT_SECONDS
from app.models import JournalEntry

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

MOOD_OPTIONS: tuple[str, ...] = (
    "happy",
    "excited",
    "grateful",
    "calm",
    "hopeful",
    "reflective",
    "neutral",
    "tired",
    "anxious",
    "sad",
    "frustrated",
    "angry",
)

_SENTIMENT_LABELS = ("very_negative", "negative", "neutral", "positive", "very_positive")


async def _gemini_text(prompt: str) -> str:
    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini API key is not configured",
        )

    url = GEMINI_URL.format(model=GEMINI_MODEL)
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    params = {"key": GEMINI_API_KEY}
    async with httpx.AsyncClient(timeout=GEMINI_TIMEOUT_SECONDS) as client:
        response = await client.post(url, params=params, json=payload)
        response.raise_for_status()
        data = response.json()
    candidates = data.get("candidates", [])
    if not candidates:
        return ""
    parts = candidates[0].get("content", {}).get("parts", [])
    if not parts:
        return ""
    return parts[0].get("text", "").strip()


def _default_week_result(gist: str = "No entries for this week yet.") -> dict:
    return {
        "gist": gist,
        "overall_sentiment": "neutral",
        "sentiment_score": 0.0,
        "themes": [],
        "model": GEMINI_MODEL,
    }


def _normalize_sentiment(value: object) -> str:
    if isinstance(value, str):
        normalized = value.strip().lower()
        if normalized in _SENTIMENT_LABELS:
            return normalized
    return "neutral"


def _normalize_sentiment_score(value: object) -> float:
    try:
        score = float(value)
    except (TypeError, ValueError):
        return 0.0
    # Accept model outputs in either [-1,1] or [0,5] style.
    if abs(score) > 1 and abs(score) <= 5:
        score = score / 5
    return max(-1.0, min(1.0, round(score, 3)))


def _normalize_themes(value: object) -> list[str]:
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        cleaned = [part.strip() for part in value.split(",")]
        return [item for item in cleaned if item]
    return []


def _extract_json_block(text: str) -> dict | None:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    candidates = [cleaned]
    match = re.search(r"\{[\s\S]*\}", cleaned)
    if match:
        candidates.append(match.group(0))

    for candidate in candidates:
        try:
            parsed = json.loads(candidate)
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            continue
    return None


def _parse_week_result(text: str) -> dict | None:
    parsed = _extract_json_block(text)
    if parsed is None:
        return None

    gist = str(parsed.get("gist", "")).strip()
    if not gist:
        return None
    return {
        "gist": gist,
        "overall_sentiment": _normalize_sentiment(parsed.get("overall_sentiment")),
        "sentiment_score": _normalize_sentiment_score(parsed.get("sentiment_score")),
        "themes": _normalize_themes(parsed.get("themes")),
        "model": GEMINI_MODEL,
    }


async def classify_mood(title: str, content: str) -> str | None:
    prompt = (
        "Pick exactly one mood label from this list: "
        + ", ".join(MOOD_OPTIONS)
        + f".\nTitle: {title}\nContent: {content}\nReturn only the label."
    )
    try:
        text = (await _gemini_text(prompt)).lower()
    except HTTPException:
        return None
    except Exception:
        return None

    for mood in MOOD_OPTIONS:
        if mood in text:
            return mood
    return None


async def analyze_week(entries: Sequence[JournalEntry]) -> dict:
    if not entries:
        return _default_week_result()

    joined = "\n\n".join([f"{entry.title}\n{entry.content}" for entry in entries])
    prompt = (
        "Summarize this journal week and return ONLY valid JSON with keys: "
        "gist (string), overall_sentiment (one of "
        f"{', '.join(_SENTIMENT_LABELS)}), sentiment_score (number from -1 to 1), "
        "themes (array of short strings). Do not include markdown fences.\n"
        f"{joined}"
    )
    text = await _gemini_text(prompt)

    if not text:
        return _default_week_result("Unable to generate weekly summary right now.")

    parsed = _parse_week_result(text)
    if parsed is not None:
        return parsed

    # Avoid leaking raw JSON/text blobs to UI when parsing fails.
    fallback_gist = "Weekly summary generated, but structured formatting was unavailable."
    return _default_week_result(fallback_gist)
