from app.models.enums import UserRole
from tests.conftest import make_access_token, profile_row
from tests.conftest import FakeSupabase


def test_beneficiary_cannot_access_admin_route(
    client, jwt_secret: str, fake_beneficiary
) -> None:
    token = make_access_token(fake_beneficiary, jwt_secret)
    response = client.get(
        "/api/v1/admin/ping",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"


def test_admin_can_access_admin_route(client, jwt_secret: str, fake_admin) -> None:
    token = make_access_token(fake_admin, jwt_secret)
    response = client.get(
        "/api/v1/admin/ping",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["data"]["role"] == UserRole.ADMIN.value


def test_jwt_role_claim_is_not_used_as_app_role(
    client, jwt_secret: str, monkeypatch, beneficiary_id
) -> None:
    fake = FakeSupabase([profile_row(beneficiary_id, UserRole.BENEFICIARY)])
    monkeypatch.setattr(
        "app.services.profile_service.get_supabase_service", lambda: fake
    )
    token = make_access_token(
        beneficiary_id,
        jwt_secret,
        extra={"role": "admin", "app_role": "admin"},
    )
    response = client.get(
        "/api/v1/admin/ping",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403
