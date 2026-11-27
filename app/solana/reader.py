"""Lecture seule de Solana. Aucune signature, aucune clé privée, aucune écriture."""

import re
from datetime import datetime, timezone
from decimal import Decimal

import httpx
from pydantic import BaseModel, Field

_SIGNATURE = re.compile(r"^[1-9A-HJ-NP-Za-km-z]{87,88}$")


class TokenTransfer(BaseModel):
    mint: str | None = None
    source: str | None = None
    destination: str | None = None
    amount: str
    decimals: int | None = None


class ChainTransaction(BaseModel):
    signature: str
    status: str
    slot: int | None = None
    block_time: datetime | None = None
    fee_lamports: int | None = None
    transfers: list[TokenTransfer] = Field(default_factory=list)
    explorer_url: str | None = None
    error: str | None = None


class TokenBalance(BaseModel):
    address: str
    amount: str | None = None
    decimals: int | None = None
    mint: str | None = None
    status: str
    error: str | None = None


class AccountInfo(BaseModel):
    address: str
    status: str
    lamports: int | None = None
    owner: str | None = None
    executable: bool | None = None
    error: str | None = None


def signature_is_valid(value: str) -> bool:
    return bool(_SIGNATURE.fullmatch(value or ""))


def explorer_url(signature: str, network: str) -> str:
    base = f"https://explorer.solana.com/tx/{signature}"
    if network == "mainnet-beta":
        return f"{base}?cluster=mainnet-beta"
    if network == "testnet":
        return f"{base}?cluster=testnet"
    return f"{base}?cluster=devnet"


class SolanaReader:
    """Client JSON-RPC. Les tests injectent un client httpx simulé."""

    def __init__(
        self,
        rpc_url: str,
        network: str,
        timeout: float = 10,
        client: httpx.AsyncClient | None = None,
    ) -> None:
        self.rpc_url = rpc_url
        self.network = network
        self.timeout = timeout
        self._client = client

    async def get_transaction(self, signature: str) -> ChainTransaction:
        if not signature_is_valid(signature):
            return ChainTransaction(
                signature=signature,
                status="invalid_signature",
                error="Signature de transaction invalide.",
            )
        try:
            payload = await self._rpc(
                "getTransaction",
                [
                    signature,
                    {
                        "encoding": "jsonParsed",
                        "maxSupportedTransactionVersion": 0,
                        "commitment": "confirmed",
                    },
                ],
            )
        except _RpcDown:
            return ChainTransaction(
                signature=signature,
                status="unavailable",
                explorer_url=explorer_url(signature, self.network),
                error="Le nœud Solana ne répond pas.",
            )
        result = payload.get("result")
        link = explorer_url(signature, self.network)
        if result is None:
            return ChainTransaction(signature=signature, status="not_found", explorer_url=link)
        meta = result.get("meta") or {}
        transfers = _transfers(result)
        block_time = result.get("blockTime")
        moment = (
            datetime.fromtimestamp(block_time, tz=timezone.utc) if isinstance(block_time, int) else None
        )
        if meta.get("err"):
            status = "failed"
        else:
            status = await self._confirmation(signature)
        return ChainTransaction(
            signature=signature,
            status=status,
            slot=result.get("slot"),
            block_time=moment,
            fee_lamports=meta.get("fee"),
            transfers=transfers,
            explorer_url=link,
        )

    async def get_token_balance(self, address: str) -> TokenBalance:
        try:
            payload = await self._rpc("getTokenAccountBalance", [address])
        except _RpcDown:
            return TokenBalance(address=address, status="unavailable", error="Le nœud Solana ne répond pas.")
        value = (payload.get("result") or {}).get("value")
        if not value:
            return TokenBalance(address=address, status="not_found")
        return TokenBalance(
            address=address,
            status="ok",
            amount=value.get("uiAmountString"),
            decimals=value.get("decimals"),
        )

    async def get_account_info(self, address: str) -> AccountInfo:
        try:
            payload = await self._rpc(
                "getAccountInfo",
                [address, {"encoding": "jsonParsed"}],
            )
        except _RpcDown:
            return AccountInfo(address=address, status="unavailable", error="Le nœud Solana ne répond pas.")
        value = (payload.get("result") or {}).get("value")
        if not value:
            return AccountInfo(address=address, status="not_found")
        return AccountInfo(
            address=address,
            status="ok",
            lamports=value.get("lamports"),
            owner=value.get("owner"),
            executable=value.get("executable"),
        )

    async def _confirmation(self, signature: str) -> str:
        try:
            payload = await self._rpc(
                "getSignatureStatuses",
                [[signature], {"searchTransactionHistory": True}],
            )
        except _RpcDown:
            return "confirmed"
        value = ((payload.get("result") or {}).get("value") or [None])[0]
        if not value:
            return "confirmed"
        if value.get("err"):
            return "failed"
        state = value.get("confirmationStatus")
        if state == "finalized":
            return "finalized"
        if state == "processed":
            return "processed"
        return "confirmed"

    async def _rpc(self, method: str, params: list) -> dict:
        body = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
        owns_client = self._client is None
        client = self._client or httpx.AsyncClient(timeout=self.timeout)
        try:
            response = await client.post(self.rpc_url, json=body)
            response.raise_for_status()
            payload = response.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise _RpcDown from exc
        finally:
            if owns_client:
                await client.aclose()
        if payload.get("error"):
            raise _RpcDown
        return payload


class _RpcDown(Exception):
    pass


def total_transferred(transfers: list[TokenTransfer]) -> Decimal | None:
    """Somme les montants d'un seul mint. Plusieurs mints : on ne devine pas."""
    if not transfers:
        return None
    mints = {item.mint for item in transfers}
    if len(mints) != 1:
        return None
    total = Decimal("0")
    for item in transfers:
        total += Decimal(item.amount)
    return total


def _transfers(result: dict) -> list[TokenTransfer]:
    found: list[TokenTransfer] = []
    for instruction in _instructions(result):
        parsed = instruction.get("parsed")
        if not isinstance(parsed, dict):
            continue
        if instruction.get("program") not in {None, "spl-token"} and "token" not in str(
            instruction.get("program", "")
        ):
            continue
        if parsed.get("type") not in {"transfer", "transferChecked"}:
            continue
        info = parsed.get("info") or {}
        amount, decimals = _amount(info)
        if amount is None:
            continue
        found.append(
            TokenTransfer(
                mint=info.get("mint"),
                source=info.get("source"),
                destination=info.get("destination"),
                amount=amount,
                decimals=decimals,
            )
        )
    return found


def _instructions(result: dict) -> list[dict]:
    items: list[dict] = []
    message = ((result.get("transaction") or {}).get("message") or {})
    items.extend(message.get("instructions") or [])
    for inner in (result.get("meta") or {}).get("innerInstructions") or []:
        items.extend(inner.get("instructions") or [])
    return items


def _amount(info: dict) -> tuple[str | None, int | None]:
    token_amount = info.get("tokenAmount") or {}
    if token_amount.get("uiAmountString") is not None:
        decimals = token_amount.get("decimals")
        return str(token_amount["uiAmountString"]), decimals
    if "amount" in info:
        return str(info["amount"]), info.get("decimals")
    return None, None
