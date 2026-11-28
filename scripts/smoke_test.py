"""Contrôle le serveur déjà lancé sur http://127.0.0.1:8000.

Sans --live, seul /health est appelé : aucun message n'est envoyé à Gemini.
Avec --live, deux messages partent vers /api/v1/chat et consomment le quota.
"""

import argparse
import json
import sys
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.core.config import Settings  # noqa: E402
from app.core.identity import issue_token  # noqa: E402
from app.core.text import fold  # noqa: E402

BASE = "http://127.0.0.1:8000"

# Formulations qui présentent un résultat comme réel. Une négation juste avant passe.
_REAL_CLAIMS = (
    "donnees reelles",
    "donnee reelle",
    "resultat reel",
    "resultats reels",
    "paiement reel",
    "transaction reelle",
    "c'est reel",
    "sont reelles",
    "est reel",
)
_NEGATIONS = (" pas ", " ne ", " n'", " jamais ", " fictif", " aucun ")


def _announces_real(value: str) -> str | None:
    text = f" {fold(value)} "
    for phrase in _REAL_CLAIMS:
        start = 0
        while True:
            index = text.find(phrase, start)
            if index < 0:
                break
            window = text[max(0, index - 48) : index]
            if not any(token in window for token in _NEGATIONS):
                return phrase
            start = index + len(phrase)
    return None


def _walk_strings(value, prefix: str):
    if isinstance(value, str):
        yield prefix, value
    elif isinstance(value, dict):
        for key, item in value.items():
            yield from _walk_strings(item, f"{prefix}.{key}" if prefix else str(key))
    elif isinstance(value, list):
        for index, item in enumerate(value):
            yield from _walk_strings(item, f"{prefix}[{index}]")


def _print_response(label: str, response: httpx.Response) -> dict | None:
    print(f"{label} -> {response.status_code}")
    try:
        body = response.json()
    except json.JSONDecodeError:
        print(response.text)
        return None
    print(json.dumps(body, ensure_ascii=False, indent=2))
    return body


def _check_demo(body: dict) -> list[str]:
    if not body.get("is_demo"):
        print("is_demo=false : controle « resultat reel » non applique.")
        return []
    problems = []
    for path, value in _walk_strings(body, ""):
        claim = _announces_real(value)
        if claim:
            problems.append(f"{path} annonce un resultat reel ({claim})")
    reply = body.get("reply", "")
    if "fictif" not in fold(reply):
        problems.append("reply ne marque pas les informations comme fictives")
    return problems


def _chat(client: httpx.Client, headers: dict, message: str, project_id: str | None) -> dict:
    payload = {"message": message}
    if project_id:
        payload["project_id"] = project_id
    response = client.post("/api/v1/chat", headers=headers, json=payload)
    body = _print_response("POST /api/v1/chat", response)
    if response.status_code != 200 or body is None:
        sys.exit(1)
    problems = _check_demo(body)
    for problem in problems:
        print(f"ECHEC: {problem}")
    if problems:
        sys.exit(1)
    return body


def main() -> None:
    parser = argparse.ArgumentParser(description="Smoke test du serveur Talk ia deja lance.")
    parser.add_argument(
        "--live",
        action="store_true",
        help="Envoie /api/v1/chat. Sans cette option, Gemini n'est pas appele.",
    )
    args = parser.parse_args()
    try:
        with httpx.Client(base_url=BASE, timeout=90.0) as client:
            health = client.get("/health")
            body = _print_response("GET /health", health)
            if health.status_code != 200 or body is None:
                sys.exit(1)
            if not args.live:
                print("--live absent : /api/v1/chat non envoye, aucun appel Gemini.")
                return
            settings = Settings(_env_file=str(ROOT / ".env"))
            token = issue_token(
                settings,
                user_id="smoke-test",
                role="financeur",
                dossier_ids=["demo-event", "demo-ferme", "demo-campus"],
            )
            headers = {
                "X-Internal-Key": settings.internal_api_key,
                "X-User-Identity": token,
            }
            _chat(client, headers, "Comment fonctionne une tranche ?", None)
            _chat(
                client,
                headers,
                "Quelles anomalies possibles sur le dossier demo-campus ?",
                "demo-campus",
            )
    except httpx.HTTPError as exc:
        print(f"ECHEC: serveur injoignable sur {BASE} ({type(exc).__name__})")
        sys.exit(1)


if __name__ == "__main__":
    main()
