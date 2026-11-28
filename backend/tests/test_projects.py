from uuid import uuid4

from tests.conftest import auth_header

PROJECT_BODY = {
    "title": "Maraîchage de Kpalimé",
    "description": "Achat de semences et d'outils.",
    "category": "agriculture",
    "location_name": "Kpalimé",
    "latitude": 6.9,
    "longitude": 0.63,
    "geofence_radius_m": 200,
    "requested_amount": "150.000000",
}

SUPPLIER_BODY = {
    "name": "Agro Supply",
    "phone": "+22890000000",
    "category": "semences",
    "wallet_address": "A" * 44,
}


def _create_project(client, domain) -> str:
    response = client.post(
        "/api/v1/projects",
        headers=auth_header(domain.beneficiary, domain.secret),
        json=PROJECT_BODY,
    )
    assert response.status_code == 201, response.text
    return response.json()["data"]["id"]


def _create_supplier(client, domain) -> str:
    response = client.post(
        "/api/v1/suppliers",
        headers=auth_header(domain.admin, domain.secret),
        json=SUPPLIER_BODY,
    )
    assert response.status_code == 201, response.text
    return response.json()["data"]["id"]


def test_create_valid_project(client, domain) -> None:
    project_id = _create_project(client, domain)
    response = client.get(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.beneficiary, domain.secret),
    )
    assert response.status_code == 200
    assert response.json()["data"]["status"] == "draft"
    assert response.json()["data"]["beneficiary_id"] == str(domain.beneficiary)


def test_reject_incomplete_project(client, domain) -> None:
    response = client.post(
        "/api/v1/projects",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={"title": "X"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_sponsor_cannot_create_project(client, domain) -> None:
    response = client.post(
        "/api/v1/projects",
        headers=auth_header(domain.sponsor, domain.secret),
        json=PROJECT_BODY,
    )
    assert response.status_code == 403


def test_cannot_modify_another_users_project(client, domain) -> None:
    project_id = _create_project(client, domain)
    response = client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.other, domain.secret),
        json={"title": "Projet volé"},
    )
    assert response.status_code == 403


def test_beneficiary_lists_only_own_drafts(client, domain) -> None:
    _create_project(client, domain)
    response = client.get(
        "/api/v1/projects",
        headers=auth_header(domain.other, domain.secret),
    )
    assert response.status_code == 200
    assert response.json()["data"]["total"] == 0


def test_admin_approves_and_sponsor_sees_catalogue(client, domain) -> None:
    project_id = _create_project(client, domain)
    approve = client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    assert approve.status_code == 200
    listed = client.get(
        "/api/v1/projects",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert listed.json()["data"]["total"] == 1


def test_beneficiary_cannot_create_supplier(client, domain) -> None:
    response = client.post(
        "/api/v1/suppliers",
        headers=auth_header(domain.beneficiary, domain.secret),
        json=SUPPLIER_BODY,
    )
    assert response.status_code == 403


def test_whitelist_and_tranche_happy_path(client, domain) -> None:
    project_id = _create_project(client, domain)
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    supplier_id = _create_supplier(client, domain)
    added = client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=auth_header(domain.sponsor, domain.secret),
        json={"supplier_id": supplier_id},
    )
    assert added.status_code == 201
    tranche = client.post(
        f"/api/v1/projects/{project_id}/tranches",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "supplier_id": supplier_id,
            "description": "Semences saison 1",
            "amount": "50.000000",
        },
    )
    assert tranche.status_code == 201
    assert tranche.json()["data"]["tranche_number"] == 1


def test_duplicate_whitelist_conflict(client, domain) -> None:
    project_id = _create_project(client, domain)
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    supplier_id = _create_supplier(client, domain)
    headers = auth_header(domain.sponsor, domain.secret)
    client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=headers,
        json={"supplier_id": supplier_id},
    )
    again = client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=headers,
        json={"supplier_id": supplier_id},
    )
    assert again.status_code == 409


def test_tranche_amount_cannot_exceed_requested(client, domain) -> None:
    project_id = _create_project(client, domain)
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    supplier_id = _create_supplier(client, domain)
    client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=auth_header(domain.sponsor, domain.secret),
        json={"supplier_id": supplier_id},
    )
    response = client.post(
        f"/api/v1/projects/{project_id}/tranches",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "supplier_id": supplier_id,
            "description": "Trop cher",
            "amount": "200.000000",
        },
    )
    assert response.status_code == 422


def test_cannot_add_tranche_after_funded(client, domain) -> None:
    project_id = _create_project(client, domain)
    domain.db.tables["projects"][0]["status"] = "funded"
    supplier_id = _create_supplier(client, domain)
    client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=auth_header(domain.admin, domain.secret),
        json={"supplier_id": supplier_id},
    )
    response = client.post(
        f"/api/v1/projects/{project_id}/tranches",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "supplier_id": supplier_id,
            "description": "Après financement",
            "amount": "10.000000",
        },
    )
    assert response.status_code == 409


def test_fund_requires_approved_status(client, domain) -> None:
    project_id = _create_project(client, domain)
    response = client.post(
        f"/api/v1/projects/{project_id}/fund",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert response.status_code == 409


def test_fund_prepares_without_on_chain_success(client, domain) -> None:
    project_id = _create_project(client, domain)
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    supplier_id = _create_supplier(client, domain)
    client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=auth_header(domain.sponsor, domain.secret),
        json={"supplier_id": supplier_id},
    )
    client.post(
        f"/api/v1/projects/{project_id}/tranches",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "supplier_id": supplier_id,
            "description": "Semences",
            "amount": "50.000000",
        },
    )
    response = client.post(
        f"/api/v1/projects/{project_id}/fund",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["project"]["sponsor_id"] == str(domain.sponsor)
    assert data["blockchain"]["ready"] is False
    assert data["project"]["status"] == "approved"


def test_cannot_remove_whitelisted_supplier_with_tranche(client, domain) -> None:
    project_id = _create_project(client, domain)
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    supplier_id = _create_supplier(client, domain)
    client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=auth_header(domain.sponsor, domain.secret),
        json={"supplier_id": supplier_id},
    )
    client.post(
        f"/api/v1/projects/{project_id}/tranches",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "supplier_id": supplier_id,
            "description": "Semences",
            "amount": "50.000000",
        },
    )
    response = client.delete(
        f"/api/v1/projects/{project_id}/suppliers/{supplier_id}",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert response.status_code == 409


def test_unknown_supplier_not_found(client, domain) -> None:
    response = client.get(
        f"/api/v1/suppliers/{uuid4()}",
        headers=auth_header(domain.admin, domain.secret),
    )
    assert response.status_code == 404
