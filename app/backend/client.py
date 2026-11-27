"""Accès au backend TrustFund. Tant qu'il n'est pas branché, le résultat est not_connected."""

from typing import Protocol

import httpx

from app.core.config import Settings
from app.demo.data import DOSSIERS


class BackendClient(Protocol):
    async def get_project_details(self, project_id: str) -> dict: ...

    async def get_funding_status(self, project_id: str) -> dict: ...

    async def get_project_budget(self, project_id: str) -> dict: ...

    async def get_submitted_proofs(self, project_id: str) -> dict: ...

    async def get_payment_transaction(self, project_id: str) -> dict: ...

    async def get_dossier(self, dossier_id: str) -> dict | None: ...


def _missing(project_id: str) -> dict:
    return {
        "status": "not_connected",
        "project_id": project_id,
        "message": "Talk ia n'a pas encore accès à cette information.",
    }


class NotConnectedBackend:
    async def get_project_details(self, project_id: str) -> dict:
        return _missing(project_id)

    async def get_funding_status(self, project_id: str) -> dict:
        return _missing(project_id)

    async def get_project_budget(self, project_id: str) -> dict:
        return _missing(project_id)

    async def get_submitted_proofs(self, project_id: str) -> dict:
        return _missing(project_id)

    async def get_payment_transaction(self, project_id: str) -> dict:
        return _missing(project_id)

    async def get_dossier(self, dossier_id: str) -> dict | None:
        return None


class DemoBackend:
    """Données fictives, marquées demo. Jamais présentées comme TrustFund réel."""

    async def get_project_details(self, project_id: str) -> dict:
        return self._public(project_id)

    async def get_funding_status(self, project_id: str) -> dict:
        dossier = DOSSIERS.get(project_id)
        if dossier is None:
            return {"status": "not_found", "demo": True, "project_id": project_id}
        return {
            "status": "ok",
            "demo": True,
            "project_id": project_id,
            "title": dossier["title"],
            "stage": dossier["stage"],
        }

    async def get_project_budget(self, project_id: str) -> dict:
        dossier = DOSSIERS.get(project_id)
        if dossier is None:
            return {"status": "not_found", "demo": True, "project_id": project_id}
        return {
            "status": "ok",
            "demo": True,
            "project_id": project_id,
            "expected_amount": dossier["expected_amount"],
            "asset": dossier["asset"],
            "display_amount_fcfa": dossier["display_amount_fcfa"],
        }

    async def get_submitted_proofs(self, project_id: str) -> dict:
        dossier = DOSSIERS.get(project_id)
        if dossier is None:
            return {"status": "not_found", "demo": True, "project_id": project_id}
        return {
            "status": "ok",
            "demo": True,
            "project_id": project_id,
            "previous_proof_count": dossier["previous_proof_count"],
            "proof_timestamps": dossier["proof_timestamps"],
        }

    async def get_payment_transaction(self, project_id: str) -> dict:
        dossier = DOSSIERS.get(project_id)
        if dossier is None:
            return {"status": "not_found", "demo": True, "project_id": project_id}
        return {
            "status": "ok",
            "demo": True,
            "project_id": project_id,
            "signature": dossier["signature"],
            "notice": "Référence fictive. Elle ne prouve pas un paiement réel.",
        }

    async def get_dossier(self, dossier_id: str) -> dict | None:
        item = DOSSIERS.get(dossier_id)
        return dict(item) if item else None

    def _public(self, project_id: str) -> dict:
        dossier = DOSSIERS.get(project_id)
        if dossier is None:
            return {"status": "not_found", "demo": True, "project_id": project_id}
        return {
            "status": "ok",
            "demo": True,
            "project_id": project_id,
            "title": dossier["title"],
            "summary": dossier["summary"],
            "stage": dossier["stage"],
        }


class HttpBackendClient:
    """Appelle le contrat proposé. Toute erreur réseau devient not_connected."""

    def __init__(self, settings: Settings, client: httpx.AsyncClient | None = None) -> None:
        self.settings = settings
        self._client = client

    async def get_project_details(self, project_id: str) -> dict:
        return await self._get(f"/api/v1/dossiers/{project_id}", project_id)

    async def get_funding_status(self, project_id: str) -> dict:
        return await self._get(f"/api/v1/dossiers/{project_id}/funding", project_id)

    async def get_project_budget(self, project_id: str) -> dict:
        return await self._get(f"/api/v1/dossiers/{project_id}/budget", project_id)

    async def get_submitted_proofs(self, project_id: str) -> dict:
        return await self._get(f"/api/v1/dossiers/{project_id}/proofs", project_id)

    async def get_payment_transaction(self, project_id: str) -> dict:
        return await self._get(f"/api/v1/dossiers/{project_id}/payment", project_id)

    async def get_dossier(self, dossier_id: str) -> dict | None:
        payload = await self._get(f"/api/v1/dossiers/{dossier_id}/rules", dossier_id)
        if payload.get("status") != "ok":
            return None
        return payload

    async def _get(self, path: str, project_id: str) -> dict:
        if not self.settings.backend_base_url:
            return _missing(project_id)
        owns = self._client is None
        client = self._client or httpx.AsyncClient(timeout=10)
        try:
            response = await client.get(
                self.settings.backend_base_url.rstrip("/") + path,
                headers={"X-Internal-Key": self.settings.backend_api_key},
            )
            if response.status_code == 404:
                return {"status": "not_found", "project_id": project_id}
            response.raise_for_status()
            data = response.json()
            data.setdefault("status", "ok")
            return data
        except (httpx.HTTPError, ValueError):
            return _missing(project_id)
        finally:
            if owns:
                await client.aclose()


def build_backend(settings: Settings) -> BackendClient:
    if settings.demo_mode:
        return DemoBackend()
    if settings.backend_base_url:
        return HttpBackendClient(settings)
    return NotConnectedBackend()
