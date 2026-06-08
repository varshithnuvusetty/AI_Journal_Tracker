import pytest
from fastapi.testclient import TestClient
from sqlmodel import SQLModel

from app.database import engine
from app.limiter import limiter
from app.main import app


@pytest.fixture(autouse=True)
def reset_db():
    limiter.enabled = False
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)
    yield


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client
