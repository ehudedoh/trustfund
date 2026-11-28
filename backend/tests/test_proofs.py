from datetime import datetime, timezone
from io import BytesIO

from PIL import Image

from tests.conftest import auth_header
from tests.test_projects import PROJECT_BODY, SUPPLIER_BODY


def _jpeg_bytes(color: tuple[int, int, int] = (12, 80, 160)) -> bytes:
    image = Image.new("RGB", (64, 64), color)
    buffer = BytesIO()
    image.save(buffer, format="JPEG")
    return buffer.getvalue()


def _setup_tranche(client, domain) -> str:
    headers_b = auth_header(domain.beneficiary, domain.secret)
    project_id = client.post(
        "/api/v1/projects", headers=headers_b, json=PROJECT_BODY
    ).json()["data"]["id"]
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    supplier_id = client.post(
        "/api/v1/suppliers",
        headers=auth_header(domain.admin, domain.secret),
        json=SUPPLIER_BODY,
    ).json()["data"]["id"]
    client.post(
        f"/api/v1/projects/{project_id}/suppliers",
        headers=auth_header(domain.sponsor, domain.secret),
        json={"supplier_id": supplier_id},
    )
    tranche = client.post(
        f"/api/v1/projects/{project_id}/tranches",
        headers=headers_b,
        json={
            "supplier_id": supplier_id,
            "description": "Semences",
            "amount": "50.000000",
        },
    )
    return tranche.json()["data"]["id"]


def _proof_form(tranche_id: str, lat: float = 6.9, lng: float = 0.63) -> dict:
    return {
        "tranche_id": tranche_id,
        "latitude": str(lat),
        "longitude": str(lng),
        "captured_at": datetime.now(timezone.utc).isoformat(),
        "capture_source": "camera",
    }


def test_valid_image_is_received_and_stored_privately(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    image = _jpeg_bytes()
    response = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.beneficiary, domain.secret),
        data=_proof_form(tranche_id),
        files={"image": ("proof.jpg", image, "image/jpeg")},
    )
    assert response.status_code == 202, response.text
    body = response.json()
    assert body["data"]["status"] == "approved"
    proof_id = body["data"]["proof_id"]
    stored = [key for key in domain.db.storage.objects if proof_id in key]
    assert stored
    detail = client.get(
        f"/api/v1/proofs/{proof_id}",
        headers=auth_header(domain.beneficiary, domain.secret),
    )
    assert detail.status_code == 200
    assert "storage_path" not in detail.json()["data"]
    report = client.get(
        f"/api/v1/proofs/{proof_id}/report",
        headers=auth_header(domain.beneficiary, domain.secret),
    )
    assert report.json()["data"]["report"]["score"] == 100
    assert report.json()["data"]["decision"] == "eligible"


def test_unauthorized_file_is_rejected(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    response = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.beneficiary, domain.secret),
        data=_proof_form(tranche_id),
        files={"image": ("note.txt", b"not-an-image", "text/plain")},
    )
    assert response.status_code == 422


def test_duplicate_hash_is_blocked(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    image = _jpeg_bytes((30, 40, 50))
    headers = auth_header(domain.beneficiary, domain.secret)
    first = client.post(
        "/api/v1/proofs",
        headers=headers,
        data=_proof_form(tranche_id),
        files={"image": ("a.jpg", image, "image/jpeg")},
    )
    assert first.status_code == 202
    second = client.post(
        "/api/v1/proofs",
        headers=headers,
        data=_proof_form(tranche_id),
        files={"image": ("b.jpg", image, "image/jpeg")},
    )
    assert second.status_code == 409
    assert second.json()["error"]["code"] == "PROOF_DUPLICATE"


def test_position_outside_geofence_is_blocked(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    response = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.beneficiary, domain.secret),
        data=_proof_form(tranche_id, lat=48.85, lng=2.35),
        files={"image": ("proof.jpg", _jpeg_bytes((1, 2, 3)), "image/jpeg")},
    )
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "PROOF_OUT_OF_GEOFENCE"


def test_other_beneficiary_cannot_submit(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    response = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.other, domain.secret),
        data=_proof_form(tranche_id),
        files={"image": ("proof.jpg", _jpeg_bytes((9, 9, 9)), "image/jpeg")},
    )
    assert response.status_code == 403


def test_declared_gallery_source_is_warning_not_crypto_proof(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    form = _proof_form(tranche_id)
    form["capture_source"] = "gallery"
    response = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.beneficiary, domain.secret),
        data=form,
        files={"image": ("proof.jpg", _jpeg_bytes((80, 10, 10)), "image/jpeg")},
    )
    assert response.status_code == 202
    assert any("déclarée" in item for item in response.json()["data"]["warnings"])
    assert response.json()["data"]["status"] == "rejected"


def test_manual_review_not_available_when_eligible(client, domain) -> None:
    tranche_id = _setup_tranche(client, domain)
    created = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.beneficiary, domain.secret),
        data=_proof_form(tranche_id),
        files={"image": ("proof.jpg", _jpeg_bytes((4, 5, 6)), "image/jpeg")},
    )
    proof_id = created.json()["data"]["proof_id"]
    response = client.post(
        f"/api/v1/proofs/{proof_id}/review",
        headers=auth_header(domain.admin, domain.secret),
        json={"decision": "approved"},
    )
    assert response.status_code == 409
