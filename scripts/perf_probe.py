import json
import time
import sys
from pathlib import Path

from fastapi.testclient import TestClient
from sqlmodel import SQLModel

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app.database import engine
from app.limiter import limiter
from app.main import app


def percentile(values: list[float], p: int) -> float:
    ordered = sorted(values)
    idx = max(0, min(len(ordered) - 1, int((p / 100) * len(ordered)) - 1))
    return round(ordered[idx], 2)


def main() -> None:
    limiter.enabled = False
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)

    client = TestClient(app)
    client.post("/auth/register", json={"username": "perf-user", "password": "password123"})
    token = client.post(
        "/auth/login",
        data={"username": "perf-user", "password": "password123"},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    client.post("/entries/", json={"title": "seed", "content": "seed"}, headers=headers)

    get_entries_ms: list[float] = []
    post_entries_ms: list[float] = []

    for i in range(80):
        start = time.perf_counter()
        client.get("/entries/", headers=headers)
        get_entries_ms.append((time.perf_counter() - start) * 1000)

    for i in range(40):
        start = time.perf_counter()
        client.post(
            "/entries/",
            json={"title": f"perf-{i}", "content": "benchmark"},
            headers=headers,
        )
        post_entries_ms.append((time.perf_counter() - start) * 1000)

    result = {
        "get_entries_ms": {
            "p50": percentile(get_entries_ms, 50),
            "p95": percentile(get_entries_ms, 95),
            "p99": percentile(get_entries_ms, 99),
        },
        "post_entries_ms": {
            "p50": percentile(post_entries_ms, 50),
            "p95": percentile(post_entries_ms, 95),
            "p99": percentile(post_entries_ms, 99),
        },
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
