import asyncio
from types import SimpleNamespace

import app.llm as backend_llm


def test_mood_options_are_non_empty():
    assert isinstance(backend_llm.MOOD_OPTIONS, tuple)
    assert len(backend_llm.MOOD_OPTIONS) >= 5


def test_sentiment_labels_expected_values():
    assert "neutral" in backend_llm._SENTIMENT_LABELS


def test_analyze_week_parses_json_response(monkeypatch):
    async def fake_text(prompt: str) -> str:
        return """```json
{
  "gist": "Productive week with balanced routine.",
  "overall_sentiment": "very_positive",
  "sentiment_score": 5,
  "themes": ["backend", "fitness", "planning"]
}
```"""

    monkeypatch.setattr(backend_llm, "_gemini_text", fake_text)
    entries = [SimpleNamespace(title="A", content="B")]
    result = asyncio.run(backend_llm.analyze_week(entries))

    assert result["gist"] == "Productive week with balanced routine."
    assert result["overall_sentiment"] == "very_positive"
    assert result["sentiment_score"] == 1.0
    assert result["themes"] == ["backend", "fitness", "planning"]


def test_analyze_week_uses_safe_fallback_when_unstructured(monkeypatch):
    async def fake_text(prompt: str) -> str:
        return "This is a paragraph response without valid json."

    monkeypatch.setattr(backend_llm, "_gemini_text", fake_text)
    entries = [SimpleNamespace(title="A", content="B")]
    result = asyncio.run(backend_llm.analyze_week(entries))

    assert result["gist"] == "Weekly summary generated, but structured formatting was unavailable."
    assert result["themes"] == []
