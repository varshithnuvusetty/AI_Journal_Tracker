from app.routers import entries as entries_router


def auth_header(client, username="entry_user", password="password123"):
    client.post("/auth/register", json={"username": username, "password": password})
    token_resp = client.post(
        "/auth/login",
        data={"username": username, "password": password},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    token = token_resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


async def _fake_mood(title, content):
    return "happy"


def test_create_and_list_entry(client, monkeypatch):
    monkeypatch.setattr(entries_router, "classify_mood", _fake_mood)
    headers = auth_header(client)
    create_resp = client.post(
        "/entries/",
        json={"title": "Day 1", "content": "Good day"},
        headers=headers,
    )
    assert create_resp.status_code == 201
    assert create_resp.json()["mood"] == "happy"

    list_resp = client.get("/entries/", headers=headers)
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1


def test_entry_ownership_enforced(client, monkeypatch):
    monkeypatch.setattr(entries_router, "classify_mood", _fake_mood)
    owner_headers = auth_header(client, "owner")
    other_headers = auth_header(client, "other")

    created = client.post(
        "/entries/",
        json={"title": "Private", "content": "hidden"},
        headers=owner_headers,
    ).json()

    get_other = client.get(f"/entries/{created['id']}", headers=other_headers)
    assert get_other.status_code == 404


def test_entry_search_filter(client, monkeypatch):
    monkeypatch.setattr(entries_router, "classify_mood", _fake_mood)
    headers = auth_header(client, "searcher")
    client.post("/entries/", json={"title": "Alpha", "content": "coding notes"}, headers=headers)
    client.post("/entries/", json={"title": "Beta", "content": "fitness log"}, headers=headers)

    filtered = client.get("/entries/?q=coding", headers=headers)
    assert filtered.status_code == 200
    assert len(filtered.json()) == 1
    assert filtered.json()[0]["title"] == "Alpha"


def test_create_entry_allows_manual_mood_override(client, monkeypatch):
    monkeypatch.setattr(entries_router, "classify_mood", _fake_mood)
    headers = auth_header(client, "override_user")
    response = client.post(
        "/entries/",
        json={"title": "Override", "content": "manual mood", "mood": "calm"},
        headers=headers,
    )
    assert response.status_code == 201
    assert response.json()["mood"] == "calm"
