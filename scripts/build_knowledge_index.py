"""Construit les embeddings Gemini des passages TrustFund.

La recherche lexicale fonctionne sans ce fichier. Quand il existe et que sa
empreinte correspond aux documents, le chat mélange les deux classements.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.core.config import get_settings  # noqa: E402
from app.rag.embed import embed_passages_sync  # noqa: E402
from app.rag.service import KnowledgeBase, _passage_hash, reusable_vectors  # noqa: E402


def main() -> None:
    settings = get_settings()
    target = ROOT / "data" / "knowledge_vectors.json"
    base = KnowledgeBase.build(ROOT, target if target.is_file() else None)
    if not base.passages:
        print("Aucun passage à indexer.")
        return
    kept = reusable_vectors(target if target.is_file() else None, base.passages)
    missing = [item for item in base.passages if item.id not in kept]
    if not missing:
        print("Embeddings à jour. Aucun appel Gemini.")
        return
    if not settings.gemini_api_key:
        print("Clé Gemini absente : les nouveaux passages restent en recherche lexicale.")
        return
    vectors = embed_passages_sync(
        settings.gemini_api_key,
        settings.knowledge_embed_model,
        [item.text for item in missing],
    )
    fresh = {
        item.id: vector
        for item, vector in zip(missing, vectors)
        if vector
    }
    stored = {**kept, **fresh}
    if not stored:
        print("Index vectoriel non construit. La recherche lexicale reste active.")
        return
    payload = {
        "fingerprint": base.business_fingerprint,
        "legal_fingerprint": base.legal_fingerprint,
        "solana_fingerprint": base.solana_fingerprint,
        "model": settings.knowledge_embed_model,
        "hashes": {item.id: _passage_hash(item) for item in base.passages if item.id in stored},
        "vectors": stored,
    }
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(payload), encoding="utf-8")
    print(
        f"{len(fresh)} nouveaux vecteurs, {len(kept)} conservés, "
        f"{len(missing) - len(fresh)} ignorés. Fichier : {target.name}."
    )


if __name__ == "__main__":
    main()
