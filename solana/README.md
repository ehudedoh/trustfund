# TrustFund — programme Anchor (Devnet)

Programme de décaissement conditionnel. L’autorité finale des transferts est **on-chain**, pas l’API.

## Instructions

| Instruction | Signataire | Rôle |
|---|---|---|
| `create_project` | sponsor | PDA `project` + vault USDC |
| `deposit` | sponsor | Transfert USDC vers le vault |
| `submit_proof` | beneficiary | PDA `tranche` + hash de preuve |
| `attest_score` | autorité Lia (serveur) | Score + hash d’attestation |
| `approve` | sponsor | Exige attestation et score ≥ 80 |
| `release_tranche` | fee payer quelconque | USDC vault → ATA fournisseur ; refuse un second release |
| `cancel_refund` | sponsor | Rembourse le solde du vault |

## PDA

- Projet : `["project", offchain_id]` où `offchain_id` = 16 octets UUID du projet Supabase
- Vault : `["vault", project_pubkey]`
- Tranche : `["tranche", project_pubkey, tranche_index_u16_le]`

Le mint USDC est passé en compte, pas gravé dans le programme. Configurer `SOLANA_USDC_MINT` dans `backend/.env`.

## CLI

Le binaire Agave est souvent ici (à ajouter au PATH) :

```bash
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
solana config set --url https://api.devnet.solana.com
```

Le Program ID doit être **exactement** (44 caractères, commence par `GHuR`) :

`GHuRZavqTD3r1SbMsorweeP4xCaKPZ54YrLSYnib4Jpb`

Une valeur tronquée parse encore en pubkey et pointe vers un autre compte.

## Déploiement Devnet

Le programme n’est pas sur Devnet tant que `GET /api/v1/blockchain/status` n’a pas `ready: true`.

```bash
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
chmod +x scripts/deploy-devnet.sh
./scripts/deploy-devnet.sh
```

Cela crée `~/.config/solana/id.json` si besoin, demande un airdrop Devnet, compile avec `cargo-build-sbf`, et déploie l’ID déjà déclaré. Ne pas cibler mainnet.

Générer une keypair Lia Devnet (ne jamais la committer si elle a des fonds) :

```bash
solana-keygen new -o ../backend/.lia-keypair.json
# SOLANA_LIA_KEYPAIR=/chemin/vers/.lia-keypair.json
```

Le backend **ne conserve pas** les clés sponsor/bénéficiaire. Il prépare une transaction non signée ; le wallet frontend signe ; `POST /api/v1/blockchain/submit` envoie ; `GET /transactions/{id}/verify` confirme via RPC. Un `send` réussi n’est pas une confirmation.

## IDL

`idl/trustfund.json` — discriminators Anchor `sha256("global:<name>")[:8]`. Le backend s’en sert via `app/solana/encoding.py`. Après `anchor build`, comparer avec `target/idl/trustfund.json`.
