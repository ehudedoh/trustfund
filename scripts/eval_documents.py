"""Système d'évaluation de l'agent documentaire, sans backend TrustFund.

Soumet chaque document du jeu de test à l'agent documentaire via un
`InMemoryDocumentFetcher`, puis compare l'extraction à la fiche de référence.

Deux modes :
    --provider fake    (défaut) Vérifie la PLOMBERIE du pipeline, pas la qualité
                       d'un modèle. Les résultats ne sont PAS des performances Gemini.
    --provider gemini  Appel réel à Gemini (consomme du quota). À ne lancer
                       qu'avec l'accord de l'utilisateur.

Usage :
    python scripts/eval_documents.py --provider fake
    python scripts/eval_documents.py --provider gemini
"""

import argparse
import asyncio
import json
import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.agents.document import DocumentAgent  # noqa: E402
from app.core.config import Settings  # noqa: E402
from app.documents.evaluation import aggregate, score_document  # noqa: E402
from app.documents.fetcher import FetchedDocument, InMemoryDocumentFetcher  # noqa: E402
from app.llm.base import LLMResponse  # noqa: E402
from app.llm.fake import FakeLLMProvider  # noqa: E402
from app.schemas.agents import AgentRequest  # noqa: E402
from app.services.memory import MemoryService  # noqa: E402

DATASET = ROOT / "tests" / "data" / "documents"
REFERENCE = DATASET / "reference.json"
REPORT = DATASET / "evaluation_report.json"


@dataclass
class _Services:
    settings: Settings
    memory: MemoryService
    document_fetcher: object


def _load_reference() -> list[dict]:
    return json.loads(REFERENCE.read_text(encoding="utf-8"))


def _build_fetcher(reference: list[dict]) -> InMemoryDocumentFetcher:
    documents: dict[str, FetchedDocument] = {}
    allowed: dict[str, set[str]] = {}
    for item in reference:
        path = DATASET / item["filename"]
        documents[item["id"]] = FetchedDocument(
            reference=item["id"],
            filename=item["filename"],
            mime_type=item["mime"],
            data=path.read_bytes(),
        )
        allowed[item["id"]] = {"demo-event"}
    return InMemoryDocumentFetcher(documents, allowed)


def _fake_llm(reference: dict) -> FakeLLMProvider:
    """Fournisseur factice qui rejoue la référence : teste la plomberie, pas un modèle."""
    extracted = {
        "document_type": "facture",
        "supplier": reference.get("supplier"),
        "date": reference.get("date"),
        "invoice_number": reference.get("invoice_number"),
        "currency": reference.get("currency"),
        "lines": reference.get("lines") or [],
        "subtotal": reference.get("subtotal"),
        "tax": reference.get("tax"),
        "total": reference.get("total"),
        "deduced": [],
        "uncertain": [],
        "inconsistencies": [],
    }
    return FakeLLMProvider(script=[LLMResponse(text=json.dumps(extracted), model="fake-model")])


def _gemini_llm(settings: Settings):
    from app.llm.gemini import GeminiProvider

    return GeminiProvider(settings)


async def _run_one(provider, services: _Services, reference: dict) -> dict:
    agent = DocumentAgent(provider, services)
    request = AgentRequest(
        message="Analyse ce justificatif",
        user_id="eval-user",
        role="beneficiaire",
        dossier_ids=["demo-event"],
        attachments=[{"type": "document", "reference": reference["id"], "filename": reference["filename"]}],
    )
    result = await agent.handle(request)
    extracted = {}
    consistency = {}
    if result.tool_results:
        payload = result.tool_results[0]
        extracted = payload.get("extracted") or {}
        consistency = payload.get("consistency") or {}
    return score_document(reference, extracted, consistency)


async def main_async(provider_name: str) -> dict:
    settings = Settings(_env_file=str(ROOT / ".env")) if (ROOT / ".env").is_file() else Settings(_env_file=None)
    reference = _load_reference()
    fetcher = _build_fetcher(reference)
    services = _Services(settings=settings, memory=MemoryService(), document_fetcher=fetcher)

    results = []
    for item in reference:
        if provider_name == "gemini":
            if not settings.gemini_api_key:
                raise SystemExit("Clé Gemini absente : mode gemini impossible.")
            provider = _gemini_llm(settings)
        else:
            provider = _fake_llm(item)
        results.append(await _run_one(provider, services, item))

    summary = aggregate(results)
    report = {
        "provider": provider_name,
        "note": (
            "Résultats FakeLLM = plomberie uniquement, PAS des performances Gemini."
            if provider_name == "fake"
            else "Résultats Gemini = appel réel du fournisseur."
        ),
        "summary": summary,
        "documents": results,
    }
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Évaluation de l'agent documentaire.")
    parser.add_argument("--provider", choices=["fake", "gemini"], default="fake")
    args = parser.parse_args()
    report = asyncio.run(main_async(args.provider))
    summary = report["summary"]
    print(f"Fournisseur : {report['provider']} — {report['note']}")
    print(f"Documents : {summary['documents']} | Réussis : {summary['passed']} | Échoués : {summary['failed']}")
    print(f"Taux de réussite : {summary['pass_rate']}%")
    print(f"Rapport : {REPORT}")


if __name__ == "__main__":
    main()