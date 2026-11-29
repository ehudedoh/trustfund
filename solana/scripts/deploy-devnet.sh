#!/usr/bin/env bash
# Build and deploy TrustFund to Solana Devnet. Never run this against mainnet.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export PATH="${HOME}/.local/share/solana/install/active_release/bin:${PATH}"
PROGRAM_ID="GHuRZavqTD3r1SbMsorweeP4xCaKPZ54YrLSYnib4Jpb"
KEYPAIR="${ROOT}/keys/trustfund-keypair.json"
SO="${ROOT}/target/deploy/trustfund.so"

if ! command -v solana >/dev/null; then
  echo "solana CLI introuvable. Installe Agave puis ajoute-le au PATH."
  exit 1
fi

solana config set --url https://api.devnet.solana.com >/dev/null

if [[ ! -f "${HOME}/.config/solana/id.json" ]]; then
  solana-keygen new --no-bip39-passphrase -o "${HOME}/.config/solana/id.json"
fi

echo "Payer: $(solana address)"
echo "Cluster: $(solana config get | awk '/RPC URL/{print $3}')"
# api.devnet.solana.com n'a plus de faucet (HTTP 410 / faux rate-limit).
solana airdrop 2 || true
echo "Balance: $(solana balance)"
if [[ "$(solana balance | awk '{print $1}')" == "0" ]]; then
  echo "SOL Devnet manquant. Alimente le payer sur https://faucet.solana.com puis relance."
  echo "Adresse: $(solana address)"
  exit 1
fi

mkdir -p "${ROOT}/target/deploy"
cp -f "${KEYPAIR}" "${ROOT}/target/deploy/trustfund-keypair.json"

cd "${ROOT}"
cargo-build-sbf --manifest-path programs/trustfund/Cargo.toml

if [[ ! -f "${SO}" ]]; then
  # cargo-build-sbf may write next to the crate
  ALT="${ROOT}/programs/trustfund/target/deploy/trustfund.so"
  if [[ -f "${ALT}" ]]; then
    mkdir -p "$(dirname "${SO}")"
    cp -f "${ALT}" "${SO}"
  else
    echo "Artefact .so introuvable."
    exit 1
  fi
fi

solana program deploy "${SO}" \
  --program-id "${KEYPAIR}" \
  --url https://api.devnet.solana.com

echo "Deployed ${PROGRAM_ID}"
solana account "${PROGRAM_ID}" --url https://api.devnet.solana.com
