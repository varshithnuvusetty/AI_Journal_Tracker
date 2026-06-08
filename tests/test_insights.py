from app.routers import insights as insights_router


def auth_header(client, username="insight_user", password="password123"):
    client.post("/auth/register", json={"username": username, "password": password})
    token_resp = client.post(
        "/auth/login",
        data={"username": username, "password": password},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    token = token_resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


async def _fake_week(entries):
    return {
        "gist": "Steady week",
        "overall_sentiment": "positive",
        "sentiment_score": 0.8,
        "themes": ["work", "health"],
        "model": "mock",
    }


def test_current_week_insight(client, monkeypatch):
    monkeypatch.setattr(insights_router, "analyze_week", _fake_week)
    headers = auth_header(client)
    response = client.get("/insights/weekly/current", headers=headers)
    assert response.status_code == 200
    body = response.json()
    assert body["cached"] is False
    assert body["overall_sentiment"] == "positive"


def test_last_week_cached_after_first_call(client, monkeypatch):
    monkeypatch.setattr(insights_router, "analyze_week", _fake_week)
    headers = auth_header(client, "cache_user")
    first = client.get("/insights/weekly/last", headers=headers)
    second = client.get("/insights/weekly/last", headers=headers)
    assert first.status_code == 200
    assert second.status_code == 200
    assert second.json()["cached"] is True
