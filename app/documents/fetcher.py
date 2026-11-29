"""Récupération sécurisée des pièces jointes.

Le cœur ne télécharge jamais une URL arbitraire fournie par un utilisateur.
Il ne connaît que des références opaques (`reference`) et une liste de dossiers
autorisés. Tant que le backend réel n'est pas branché, l'adaptateur par défaut
répond « non connecté » : aucune analyse n'est alors possible et le document
n'est pas transmis au modèle.
"""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class FetchedDocument:
    """Octets d'un document, déjà validés par le cœur."""

    reference: str
    filename: str
    mime_type: str
    data: bytes


class DocumentFetchError(Exception):
    """Récupération impossible. Code public, aucun détail interne."""

    def __init__(self, code: str) -> None:
        self.code = code
        self.public_message = _MESSAGES[code]
        super().__init__(code)


_MESSAGES = {
    "not_connected": "L'accès aux documents n'est pas encore connecté au backend.",
    "forbidden": "Ce document est hors de votre périmètre.",
    "invalid_reference": "La référence du document est invalide.",
    "not_found": "Le document est introuvable.",
    "too_large": "Le document est trop volumineux.",
    "invalid_format": "Le format du document n'est pas accepté.",
    "unreadable": "Le document est illisible ou malformé.",
}


class DocumentFetcher(Protocol):
    """Interface de récupération. Remplaçable par un adaptateur backend plus tard."""

    async def fetch(self, reference: str, dossier_ids: list[str]) -> FetchedDocument: ...


class NotConnectedDocumentFetcher:
    """Adaptateur par défaut : le backend de téléchargement n'existe pas encore."""

    async def fetch(self, reference: str, dossier_ids: list[str]) -> FetchedDocument:
        raise DocumentFetchError("not_connected")


class InMemoryDocumentFetcher:
    """Adaptateur simulé pour les tests. Ne touche ni au réseau ni au disque.

    La clé est la référence opaque. `allowed_by` reproduit le contrôle de
    périmètre : une référence dont les dossiers autorisés n'intersectent pas
    `dossier_ids` est refusée avant tout octet lu.
    """

    def __init__(self, documents: dict[str, FetchedDocument], allowed_by: dict[str, set[str]] | None = None) -> None:
        self._documents = documents
        self._allowed_by = allowed_by or {}

    async def fetch(self, reference: str, dossier_ids: list[str]) -> FetchedDocument:
        if not reference or not reference.strip():
            raise DocumentFetchError("invalid_reference")
        allowed = self._allowed_by.get(reference)
        if allowed is not None and not (allowed & set(dossier_ids)):
            raise DocumentFetchError("forbidden")
        document = self._documents.get(reference)
        if document is None:
            raise DocumentFetchError("not_found")
        return document


class HttpDocumentFetcher:
    """Adaptateur HTTP vers le backend TrustFund. Refuse toute URL arbitraire."""

    def __init__(self, settings, client=None) -> None:
        self.settings = settings
        self._client = client

    async def fetch(self, reference: str, dossier_ids: list[str]) -> FetchedDocument:
        import httpx

        if not reference or not reference.strip():
            raise DocumentFetchError("invalid_reference")
        if not self.settings.backend_base_url:
            raise DocumentFetchError("not_connected")
        owns = self._client is None
        client = self._client or httpx.AsyncClient(timeout=15)
        try:
            response = await client.get(
                self.settings.backend_base_url.rstrip("/") + f"/api/v1/documents/{reference.strip()}",
                headers={
                    "X-Internal-Key": self.settings.backend_api_key,
                    "X-Dossier-Ids": ",".join(dossier_ids),
                },
            )
            if response.status_code == 403:
                raise DocumentFetchError("forbidden")
            if response.status_code == 404:
                raise DocumentFetchError("not_found")
            response.raise_for_status()
            mime = response.headers.get("content-type", "application/octet-stream").split(";")[0].strip()
            filename = response.headers.get("x-document-filename") or reference.strip()
            return FetchedDocument(
                reference=reference.strip(),
                filename=filename,
                mime_type=mime,
                data=response.content,
            )
        except DocumentFetchError:
            raise
        except (httpx.HTTPError, ValueError):
            raise DocumentFetchError("not_connected") from None
        finally:
            if owns:
                await client.aclose()


def build_document_fetcher(settings) -> DocumentFetcher:
    """Sélectionne l'adaptateur. Jamais d'URL arbitraire, jamais de réseau caché."""
    if getattr(settings, "backend_base_url", "") and not getattr(settings, "demo_mode", False):
        return HttpDocumentFetcher(settings)
    return NotConnectedDocumentFetcher()