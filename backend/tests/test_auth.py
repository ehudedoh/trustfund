import jwt

from tests.conftest import make_access_token


def test_profile_me_requires_token(client) -> None:
    response = client.get("/api/v1/profiles/me")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_invalid_token_is_rejected(client, jwt_secret: str) -> None:
    response = client.get(
        "/api/v1/profiles/me",
        headers={"Authorization": "Bearer not-a-jwt"},
    )
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHENTICATED"


def test_expired_token_is_rejected(client, jwt_secret: str, fake_beneficiary) -> None:
    token = make_access_token(fake_beneficiary, jwt_secret, expired=True)
    response = client.get(
        "/api/v1/profiles/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 401


def test_alg_none_token_is_rejected(client, jwt_secret: str, fake_beneficiary) -> None:
    token = jwt.encode(
        {"sub": str(fake_beneficiary), "aud": "authenticated", "exp": 9999999999},
        key="",
        algorithm="none",
    )
    response = client.get(
        "/api/v1/profiles/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 401


def test_connected_user_reads_own_profile(
    client, jwt_secret: str, fake_beneficiary
) -> None:
    token = make_access_token(fake_beneficiary, jwt_secret)
    response = client.get(
        "/api/v1/profiles/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["data"]["id"] == str(fake_beneficiary)
    assert body["data"]["role"] == "beneficiary"


def test_session_returns_profile(client, jwt_secret: str, fake_beneficiary) -> None:
    token = make_access_token(fake_beneficiary, jwt_secret)
    response = client.get(
        "/api/v1/auth/session",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["data"]["role"] == "beneficiary"


def test_patch_profile_rejects_role_field(
    client, jwt_secret: str, fake_beneficiary
) -> None:
    token = make_access_token(fake_beneficiary, jwt_secret)
    response = client.patch(
        "/api/v1/profiles/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"role": "admin", "full_name": "Hacker"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_patch_profile_updates_allowed_fields(
    client, jwt_secret: str, fake_beneficiary
) -> None:
    token = make_access_token(fake_beneficiary, jwt_secret)
    response = client.patch(
        "/api/v1/profiles/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"full_name": "Ada Byron"},
    )
    assert response.status_code == 200
    assert response.json()["data"]["full_name"] == "Ada Byron"
    assert response.json()["data"]["role"] == "beneficiary"
