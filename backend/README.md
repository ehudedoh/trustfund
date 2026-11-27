# TrustFund backend

API REST FastAPI pour le MVP TrustFund (Dev3pack Global Solana Hackathon 2026).

## Phase 1

Socle uniquement : application démarrable, `/health`, Swagger, configuration. Aucune route métier, pas de Supabase ni de Solana.

## Installation locale

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Ne commitez jamais le fichier `.env`. Les clés (Supabase service role, Lia, ElevenLabs) restent côté serveur.

## Lancement

Depuis le dossier `backend/` :

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Santé : http://localhost:8000/health
- Swagger : http://localhost:8000/docs
- ReDoc : http://localhost:8000/redoc
- OpenAPI : http://localhost:8000/openapi.json

## Tests

```bash
cd backend
source .venv/bin/activate
pytest -q
```

## Structure

Voir `BACKEND_SPEC.md`. Les modules `api/v1/endpoints`, services, auth et clients externes sont ajoutés aux phases suivantes.
