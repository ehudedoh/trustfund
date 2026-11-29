from tests.conftest import auth_header


def test_register_and_login_with_google(client, domain, monkeypatch) -> None:
    monkeypatch.setattr(
        "app.services.phone_auth_service.fetch_google_profile",
        lambda _token: {
            "sub": "google-sub-1",
            "email": "afi@example.com",
            "full_name": "Afi Mensah",
        },
    )
    created = client.post(
        "/api/v1/auth/register",
        json={
            "google_access_token": "ya29.test",
            "pin": "2580",
            "full_name": "Afi Mensah",
            "role": "beneficiaire",
            "phone": "+22890123456",
        },
    )
    assert created.status_code == 201, created.text
    profile = created.json()["data"]["profile"]
    assert profile["email"] == "afi@example.com"
    assert profile["google_id"] == "google-sub-1"

    lookup = client.post(
        "/api/v1/auth/lookup",
        json={"google_access_token": "ya29.test"},
    )
    assert lookup.status_code == 200
    assert lookup.json()["data"]["id"] == profile["id"]

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "afi@example.com", "pin": "2580"},
    )
    assert login.status_code == 200
    me = client.get(
        "/api/v1/auth/session",
        headers={"Authorization": f"Bearer {login.json()['data']['access_token']}"},
    )
    assert me.status_code == 200


def test_lookup_unknown_google(client, domain, monkeypatch) -> None:
    monkeypatch.setattr(
        "app.services.phone_auth_service.fetch_google_profile",
        lambda _token: {
            "sub": "nobody",
            "email": "nobody@example.com",
            "full_name": "Personne",
        },
    )
    response = client.post(
        "/api/v1/auth/lookup",
        json={"google_access_token": "ya29.unknown"},
    )
    assert response.status_code == 404


def test_existing_jwt_still_works_with_email_fields(client, domain) -> None:
    response = client.get(
        "/api/v1/auth/session",
        headers=auth_header(domain.beneficiary, domain.secret),
    )
    assert response.status_code == 200
