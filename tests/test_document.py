"""Agent documentaire : extraction, cohérence, accès et erreurs.

Aucun appel Gemini réel, aucun backend réel. Le fournisseur est simulé et les
documents sont fournis par un adaptateur en mémoire.
"""

import json

from fastapi.testclient import TestClient

from app.anomalies.journal import MemoryAnomalyJournal
from app.core.errors import LLMError
from app.documents.fetcher import FetchedDocument, InMemoryDocumentFetcher
from app.llm.base import LLMResponse
from app.llm.fake import FakeLLMProvider
from app.main import create_app
from app.services.sessions import MemorySessionStore
from tests.conftest import identity_headers

_PDF = b"%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n"
_PDF_INVALID = b"NOT A PDF"


def _client(settings, *, documents, allowed_by=None, script=None):
    fake = FakeLLMProvider(script=script or [], model="fake-model")
    fetcher = InMemoryDocumentFetcher(documents, allowed_by)
    application = create_app(
        settings=settings,
        llm=fake,
        journal=MemoryAnomalyJournal(),
        sessions=MemorySessionStore(settings.session_ttl_seconds),
        document_fetcher=fetcher,
    )
    return TestClient(application), fake


def _doc(reference="r1", name="facture.pdf", mime="application/pdf", data=_PDF):
    return FetchedDocument(reference=reference, filename=name, mime_type=mime, data=data)


def _json_response(payload: dict) -> LLMResponse:
    return LLMResponse(text=json.dumps(payload), model="fake-model")


def _post(client, headers, message, attachments):
    return client.post(
        "/api/v1/chat",
        json={"message": message, "attachments": attachments},
        headers=headers,
    )


def test_readable_invoice_is_extracted(settings):
    extracted = {
        "supplier": "Fournisseur A",
        "date": "2026-01-10",
        "invoice_number": "F-1",
        "currency": "USDC",
        "lines": [{"description": "Prestation", "quantity": 2, "unit_price": 50, "amount": 100}],
        "subtotal": 100,
        "tax": 0,
        "total": 100,
        "uncertain": [],
    }
    client, fake = _client(settings, documents={"r1": _doc()}, script=[_json_response(extracted)])
    headers = identity_headers(settings, role="beneficiaire", dossier_ids=["demo-event"])
    response = _post(
        client,
        headers,
        "Analyse cette facture",
        [{"type": "document", "reference": "r1", "filename": "facture.pdf"}],
    )
    assert response.status_code == 200
    body = response.json()
    assert body["agent_used"] == "document"
    assert "Fournisseur A" in body["reply"]
    assert body["requires_human_review"] is False
    assert fake.attachment_calls and fake.attachment_calls[0][0].data == _PDF


def test_receipt_with_missing_fields(settings):
    extracted = {
        "supplier": "Fournisseur B",
        "date": None,
        "invoice_number": None,
        "currency": None,
        "lines": [],
        "subtotal": None,
        "tax": None,
        "total": None,
        "uncertain": ["montant illisible"],
    }
    client, _ = _client(settings, documents={"r1": _doc(name="recu.pdf")}, script=[_json_response(extracted)])
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(
        client,
        headers,
        "Analyse ce reçu",
        [{"type": "document", "reference": "r1", "filename": "recu.pdf"}],
    ).json()
    assert "manquantes" in body["reply"].lower()
    assert body["requires_human_review"] is True


def test_invalid_pdf_is_refused(settings):
    client, fake = _client(settings, documents={"r1": _doc(data=_PDF_INVALID)})
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(
        client,
        headers,
        "Analyse ce document",
        [{"type": "document", "reference": "r1", "filename": "bad.pdf"}],
    ).json()
    assert body["agent_used"] == "document"
    assert "malform" in body["reply"].lower() or "illisible" in body["reply"].lower()
    assert fake.attachment_calls == []
    assert body["requires_human_review"] is True


def test_inaccessible_document_is_not_analyzed(settings):
    client, fake = _client(settings, documents={})
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(
        client,
        headers,
        "Analyse ce document",
        [{"type": "document", "reference": "missing", "filename": "x.pdf"}],
    ).json()
    assert "introuvable" in body["reply"].lower()
    assert fake.attachment_calls == []


def test_document_out_of_scope_is_refused(settings):
    client, fake = _client(
        settings,
        documents={"r1": _doc()},
        allowed_by={"r1": {"demo-campus"}},
    )
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(
        client,
        headers,
        "Analyse ce document",
        [{"type": "document", "reference": "r1", "filename": "x.pdf"}],
    ).json()
    assert "hors de votre périmètre" in body["reply"].lower()
    assert fake.attachment_calls == []


def test_inconsistent_amount_is_flagged(settings):
    extracted = {
        "supplier": "Fournisseur C",
        "date": "2026-02-01",
        "invoice_number": "F-2",
        "currency": "USDC",
        "lines": [{"description": "Service", "quantity": 1, "unit_price": 100, "amount": 100}],
        "subtotal": 100,
        "tax": 0,
        "total": 999,
        "uncertain": [],
    }
    client, _ = _client(settings, documents={"r1": _doc()}, script=[_json_response(extracted)])
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(
        client,
        headers,
        "Analyse cette facture",
        [{"type": "document", "reference": "r1", "filename": "facture.pdf"}],
    ).json()
    assert "anomalie possible" in body["reply"].lower()
    assert body["requires_human_review"] is True


def test_document_without_amount_is_honest(settings):
    extracted = {
        "supplier": "Fournisseur D",
        "date": "2026-03-01",
        "invoice_number": None,
        "currency": None,
        "lines": [],
        "subtotal": None,
        "tax": None,
        "total": None,
        "uncertain": ["aucun montant identifiable"],
    }
    client, _ = _client(settings, documents={"r1": _doc()}, script=[_json_response(extracted)])
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(
        client,
        headers,
        "Analyse ce document",
        [{"type": "document", "reference": "r1", "filename": "doc.pdf"}],
    ).json()
    assert "manquantes" in body["reply"].lower() or "incertain" in body["reply"].lower()
    assert body["requires_human_review"] is True


def test_gemini_error_is_handled(settings):
    client, _ = _client(
        settings,
        documents={"r1": _doc()},
        script=[LLMError("timeout")],
    )
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    response = _post(
        client,
        headers,
        "Analyse cette facture",
        [{"type": "document", "reference": "r1", "filename": "facture.pdf"}],
    )
    assert response.status_code == 200
    body = response.json()
    assert "pu analyser" in body["reply"].lower()
    assert body["requires_human_review"] is True


def test_analysis_request_without_document(settings):
    client, fake = _client(settings, documents={})
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    body = _post(client, headers, "Analyse cette facture", []).json()
    assert body["agent_used"] == "document"
    assert "pièce jointe" in body["reply"].lower()
    assert fake.attachment_calls == []


def test_not_connected_backend_says_document_unavailable(settings):
    from app.documents.fetcher import NotConnectedDocumentFetcher
    from app.anomalies.journal import MemoryAnomalyJournal

    fake = FakeLLMProvider(model="fake-model")
    application = create_app(
        settings=settings,
        llm=fake,
        journal=MemoryAnomalyJournal(),
        sessions=MemorySessionStore(settings.session_ttl_seconds),
        document_fetcher=NotConnectedDocumentFetcher(),
    )
    with TestClient(application) as client:
        headers = identity_headers(settings, dossier_ids=["demo-event"])
        body = _post(
            client,
            headers,
            "Analyse cette facture",
            [{"type": "document", "reference": "r1", "filename": "facture.pdf"}],
        ).json()
    assert "pas encore connecté" in body["reply"].lower()
    assert fake.attachment_calls == []