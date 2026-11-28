from tests.conftest import auth_header, mock_gemini_vision
from tests.test_proofs import _jpeg_bytes, _proof_form, _setup_tranche


def _submit(client, domain, color=(12, 80, 160), source="camera"):
    tranche_id = _setup_tranche(client, domain)
    form = _proof_form(tranche_id)
    form["capture_source"] = source
    response = client.post(
        "/api/v1/proofs",
        headers=auth_header(domain.beneficiary, domain.secret),
        data=form,
        files={"image": ("proof.jpg", _jpeg_bytes(color), "image/jpeg")},
    )
    return response


def test_submit_runs_lia_and_marks_eligible(client, domain) -> None:
    response = _submit(client, domain)
    assert response.status_code == 202, response.text
    body = response.json()["data"]
    assert body["status"] == "approved"
    proof_id = body["proof_id"]
    report = client.get(
        f"/api/v1/lia/proofs/{proof_id}/analysis",
        headers=auth_header(domain.beneficiary, domain.secret),
    )
    assert report.status_code == 200
    data = report.json()["data"]
    assert data["decision"] == "eligible"
    assert data["score"] == 100
    assert data["report"]["gemini_used"] is True
    assert data["report"]["criteria"]["location"]["score"] == 25
    assert data["report"]["criteria"]["receipt"]["score"] == 25


def test_gallery_capture_is_blocking_reject(client, domain) -> None:
    response = _submit(client, domain, color=(80, 10, 10), source="gallery")
    assert response.status_code == 202
    assert response.json()["data"]["status"] == "rejected"
    proof_id = response.json()["data"]["proof_id"]
    analysis = client.get(
        f"/api/v1/lia/proofs/{proof_id}/analysis",
        headers=auth_header(domain.beneficiary, domain.secret),
    ).json()["data"]
    assert analysis["decision"] == "rejected"
    assert "imported_capture_declared" in analysis["report"]["blocking_flags"]


def test_gemini_failure_does_not_invent_visual_scores(
    client, domain, monkeypatch
) -> None:
    def failed(_image, _mime, _context):
        return {
            "available": False,
            "error": "Gemini n'a pas renvoyé d'analyse utilisable.",
            "receipt": {
                "supplier": None,
                "amount": None,
                "date": None,
                "score": 0,
                "status": "failed",
                "note": "down",
            },
            "context": {"score": 0, "status": "failed", "note": "down"},
            "image": {
                "score": 0,
                "status": "failed",
                "ai_generated": False,
                "note": "down",
            },
            "reasons": ["Gemini n'a pas renvoyé d'analyse utilisable."],
        }

    monkeypatch.setattr("app.services.lia_service.analyze_proof_image", failed)
    response = _submit(client, domain, color=(1, 2, 3))
    assert response.status_code == 202
    proof_id = response.json()["data"]["proof_id"]
    report = client.get(
        f"/api/v1/proofs/{proof_id}/report",
        headers=auth_header(domain.beneficiary, domain.secret),
    ).json()["data"]["report"]
    assert report["gemini_used"] is False
    assert report["criteria"]["receipt"]["score"] == 0
    assert report["criteria"]["context"]["score"] == 0
    assert report["criteria"]["image"]["score"] == 0
    assert report["criteria"]["location"]["score"] == 25
    assert report["score"] < 80
    assert report["decision"] == "rejected"


def test_mid_score_goes_to_manual_review(client, domain, monkeypatch) -> None:
    monkeypatch.setattr(
        "app.services.lia_service.analyze_proof_image",
        mock_gemini_vision({"receipt": 5, "context": 5, "image": 5}),
    )
    response = _submit(client, domain, color=(9, 9, 9))
    assert response.status_code == 202
    assert response.json()["data"]["status"] == "manual_review"
    proof_id = response.json()["data"]["proof_id"]
    reviewed = client.post(
        f"/api/v1/proofs/{proof_id}/review",
        headers=auth_header(domain.admin, domain.secret),
        json={"decision": "approved"},
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["data"]["status"] == "approved"


def test_sponsor_cannot_reanalyze(client, domain) -> None:
    created = _submit(client, domain, color=(4, 5, 6))
    proof_id = created.json()["data"]["proof_id"]
    response = client.post(
        f"/api/v1/lia/proofs/{proof_id}/analyze",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert response.status_code == 403


def test_admin_can_force_reanalyze(client, domain) -> None:
    created = _submit(client, domain, color=(20, 21, 22))
    proof_id = created.json()["data"]["proof_id"]
    again = client.post(
        f"/api/v1/lia/proofs/{proof_id}/analyze?force=true",
        headers=auth_header(domain.admin, domain.secret),
    )
    assert again.status_code == 200
    assert again.json()["data"]["decision"] == "eligible"
