# TrustFund backend

API REST FastAPI pour le MVP TrustFund (Dev3pack Global Solana Hackathon 2026).

## Phases

- Phase 1 : socle FastAPI (`/health`, Swagger, configuration).
- Phase 2 : schéma PostgreSQL, RLS, buckets Storage privés, client Supabase serveur.
- Phase 3 : vérification JWT, `/profiles/me`, rôles, route admin protégée.
- Phase 4 : projets, fournisseurs, liste blanche, tranches. Le financement prépare le métier, sans succès Solana simulé.
- Phase 5 : preuves (upload, SHA-256, hash perceptuel 8×8 via Pillow, géofence déclarée, Storage privé).
- Solana : programme Anchor dans `solana/` + routes `/api/v1/blockchain/*`. Aucun succès on-chain n’est simulé.
- Phase 6 : Lia (Gemini `gemini-3.1-flash-lite` pour reçu/contexte/image + règles lieu/temps). Score ≥80 éligible, 50–79 revue, <50 ou flag bloquant = rejeté. Pas de score visuel inventé si Gemini échoue.
- Phase 8 : ElevenLabs (`POST/GET /api/v1/transactions/{id}/audio`). Résumé vocal uniquement si la transaction est confirmée ; MP3 privé réutilisé ; 503 + transcript si la clé ou l’API manque. Pas de faux fichier audio.

## Supabase (phase 2)

1. Créer un projet sur [Supabase](https://supabase.com) (Auth activé).
2. Copier URL, `anon` key, `service_role` key et JWT secret dans `backend/.env`.
3. Appliquer les fichiers de `supabase/migrations/` **dans l’ordre du nom**, via l’éditeur SQL du dashboard ou :

   ```bash
   supabase db push
   ```

   si la CLI est liée au projet.

4. Vérifier que les buckets `proofs` et `audio` existent et sont **privés**.

La clé `SUPABASE_SERVICE_ROLE_KEY` contourne le RLS. Elle ne doit jamais partir dans le frontend, les logs ou le dépôt. Les politiques RLS protègent un accès direct client ; l’API devra quand même contrôler les permissions (phase 3).

Le rôle `admin` ne peut pas être choisi à l’inscription (trigger `handle_new_user`) :

```bash
cd backend
python scripts/init_admin.py <USER_UUID>
```

Le frontend s’authentifie avec Supabase Auth et envoie `Authorization: Bearer <access_token>`. Le rôle applicatif est lu dans `profiles`, jamais dans le claim JWT `role` (rôle Postgres).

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

Le frontend (PWA, `origin/michel` copié ici) : `cd frontend && npm install && npm run dev` (port 5173). CORS autorise `FRONTEND_URL` et `127.0.0.1`.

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

Voir `BACKEND_SPEC.md` et `solana/README.md`. Coller `LIA_API_KEY` (Google AI Studio) dans `.env`. Les tests unitaires mockent Gemini et n’appellent pas l’API.

Les tests marqués `integration` appellent un projet Supabase réel et sont ignorés si les variables d’environnement manquent :

```bash
pytest -q
pytest -q -m integration
```
