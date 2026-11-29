from uuid import uuid4

from app.solana.encoding import (
    amount_to_base_units,
    discriminator,
    encode_create_project,
    encode_deposit,
)
from tests.conftest import auth_header
from tests.test_projects import PROJECT_BODY


def test_anchor_discriminators_match_idl() -> None:
    assert discriminator("create_project").hex() == "94dbb52add7291be"
    assert discriminator("deposit").hex() == "f223c68952e1f2b6"
    assert discriminator("release_tranche").hex() == "9c899f05502685e3"


def test_create_project_instruction_layout() -> None:
    project_id = uuid4()
    data = encode_create_project(project_id, 150_000_000)
    assert data[:8] == discriminator("create_project")
    assert data[8:24] == project_id.bytes
    assert int.from_bytes(data[24:32], "little") == 150_000_000


def test_usdc_amount_conversion() -> None:
    assert amount_to_base_units("150.5") == 150_500_000
    assert encode_deposit(1_000_000)[8:] == (1_000_000).to_bytes(8, "little")


def test_blockchain_status_reports_cluster(client, domain) -> None:
    response = client.get("/api/v1/blockchain/status")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["cluster"] == "devnet"
    assert data["ready"] is False


def test_blockchain_create_requires_program_config(client, domain) -> None:
    headers = auth_header(domain.beneficiary, domain.secret)
    project_id = client.post(
        "/api/v1/projects", headers=headers, json=PROJECT_BODY
    ).json()["data"]["id"]
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    response = client.post(
        f"/api/v1/blockchain/projects/{project_id}/create",
        headers=auth_header(domain.sponsor, domain.secret),
        json={"wallet": "11111111111111111111111111111111"},
    )
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "CHAIN_UNAVAILABLE"


def test_attest_without_lia_score_conflicts(client, domain) -> None:
    response = client.post(
        f"/api/v1/blockchain/proofs/{uuid4()}/attest",
        headers=auth_header(domain.admin, domain.secret),
    )
    assert response.status_code in {404, 409, 503}
