from tests.conftest import auth_header


def test_register_phone_and_login(client, domain) -> None:
    created = client.post(
        "/api/v1/auth/register",
        json={
            "phone": "+22890112233",
            "pin": "1234",
            "full_name": "Koffi Mensah",
            "role": "beneficiaire",
        },
    )
    assert created.status_code == 201, created.text
    token = created.json()["data"]["access_token"]
    profile = created.json()["data"]["profile"]
    assert profile["role"] == "beneficiary"
    assert profile["phone"] == "+22890112233"

    me = client.get("/api/v1/profiles/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["data"]["id"] == profile["id"]

    login = client.post(
        "/api/v1/auth/login",
        json={"phone": "90 11 22 33", "pin": "1234"},
    )
    assert login.status_code == 200
    assert login.json()["data"]["profile"]["id"] == profile["id"]


def test_login_rejects_wrong_pin(client, domain) -> None:
    client.post(
        "/api/v1/auth/register",
        json={
            "phone": "+22890445566",
            "pin": "4321",
            "full_name": "Ama",
            "role": "financier",
        },
    )
    response = client.post(
        "/api/v1/auth/login",
        json={"phone": "+22890445566", "pin": "0000"},
    )
    assert response.status_code == 401


def test_duplicate_phone_conflicts(client, domain) -> None:
    payload = {
        "phone": "+22890778899",
        "pin": "1111",
        "full_name": "Yao",
        "role": "fournisseur",
    }
    assert client.post("/api/v1/auth/register", json=payload).status_code == 201
    again = client.post("/api/v1/auth/register", json=payload)
    assert again.status_code == 409


def test_lookup_unknown_phone(client, domain) -> None:
    response = client.post("/api/v1/auth/lookup", json={"phone": "+22890000001"})
    assert response.status_code == 404


def test_existing_jwt_session_still_works(client, domain) -> None:
    response = client.get(
        "/api/v1/auth/session",
        headers=auth_header(domain.beneficiary, domain.secret),
    )
    assert response.status_code == 200
