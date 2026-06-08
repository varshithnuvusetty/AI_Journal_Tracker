def register_user(client, username="alice", password="password123"):
    return client.post("/auth/register", json={"username": username, "password": password})


def login_user(client, username="alice", password="password123"):
    return client.post(
        "/auth/login",
        data={"username": username, "password": password},
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )


def test_register_success(client):
    response = register_user(client)
    assert response.status_code == 201
    body = response.json()
    assert body["username"] == "alice"
    assert "hashed_password" not in body


def test_register_duplicate_username(client):
    first = register_user(client)
    second = register_user(client)
    assert first.status_code == 201
    assert second.status_code == 409


def test_login_success(client):
    register_user(client)
    response = login_user(client)
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]


def test_login_invalid_password(client):
    register_user(client)
    response = login_user(client, password="wrong-pass")
    assert response.status_code == 401
