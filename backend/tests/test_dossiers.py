from tests.conftest import auth_header


def test_create_and_list_dossier(client, domain) -> None:
    created = client.post(
        "/api/v1/dossiers",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "objet": "Semences de maïs",
            "montant_demande": "150000",
            "quartier": "Kpalimé",
            "description": "Achat de semences pour la saison.",
        },
    )
    assert created.status_code == 201, created.text
    dossier = created.json()["data"]
    assert dossier["etape"] == "demande"
    assert dossier["objet"] == "Semences de maïs"

    listed = client.get(
        "/api/v1/dossiers",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert listed.status_code == 200
    assert listed.json()["data"]["total"] if "total" in listed.json()["data"] else len(
        listed.json()["data"]["items"]
    )
    assert any(item["id"] == dossier["id"] for item in listed.json()["data"]["items"])


def test_sponsor_approve_tranches(client, domain) -> None:
    created = client.post(
        "/api/v1/dossiers",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "objet": "Outils agricoles",
            "montant_demande": "100000",
            "quartier": "Lomé",
            "description": "Houes et arrosoirs.",
        },
    )
    dossier_id = created.json()["data"]["id"]
    approved = client.post(
        f"/api/v1/dossiers/{dossier_id}/actions",
        headers=auth_header(domain.sponsor, domain.secret),
        json={
            "action": "approve",
            "montant_valide": "100000",
            "tranches": ["60000", "40000"],
        },
    )
    assert approved.status_code == 200, approved.text
    data = approved.json()["data"]
    assert data["etape"] == "valide"
    assert len(data["tranches"]) == 2


def test_release_without_program_is_honest(client, domain) -> None:
    created = client.post(
        "/api/v1/dossiers",
        headers=auth_header(domain.beneficiary, domain.secret),
        json={
            "objet": "Semences",
            "montant_demande": "50000",
            "quartier": "Lomé",
            "description": "Test décaissement.",
        },
    )
    dossier_id = created.json()["data"]["id"]
    client.post(
        f"/api/v1/dossiers/{dossier_id}/actions",
        headers=auth_header(domain.sponsor, domain.secret),
        json={
            "action": "approve",
            "montant_valide": "50000",
            "tranches": ["50000"],
        },
    )
    client.post(
        f"/api/v1/dossiers/{dossier_id}/actions",
        headers=auth_header(domain.sponsor, domain.secret),
        json={
            "action": "score",
            "tranche_index": 1,
            "score": 85,
        },
    )
    client.post(
        f"/api/v1/dossiers/{dossier_id}/actions",
        headers=auth_header(domain.sponsor, domain.secret),
        json={
            "action": "conversion",
            "tranche_index": 1,
            "conversion": {"source": "BCEAO", "taux": 600, "date": "2026-11-28"},
        },
    )
    released = client.post(
        f"/api/v1/dossiers/{dossier_id}/actions",
        headers=auth_header(domain.sponsor, domain.secret),
        json={
            "action": "release",
            "tranche_index": 1,
            "wallet": "4jHfCLXHM9H4Kf81HaRVMfxbG3QrN9NepmabLE8k1JFr",
        },
    )
    assert released.status_code in {409, 422, 503}
    body = released.json()
    assert body["success"] is False
    assert "hash" not in (body.get("data") or {})
