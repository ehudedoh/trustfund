"""Lecteur Solana simulé. Aucun appel réseau dans ce fichier."""

import json

import httpx
import pytest

from app.solana.reader import SolanaReader


def _reader(handler) -> SolanaReader:
    transport = httpx.MockTransport(handler)
    client = httpx.AsyncClient(transport=transport)
    return SolanaReader("http://solana.test", "devnet", client=client)


def _tx(err=None) -> dict:
    return {
        "jsonrpc": "2.0",
        "id": 1,
        "result": {
            "slot": 42,
            "blockTime": 1700000000,
            "meta": {"err": err, "fee": 5000},
            "transaction": {
                "message": {
                    "instructions": [
                        {
                            "program": "spl-token",
                            "parsed": {
                                "type": "transferChecked",
                                "info": {
                                    "source": "Source111",
                                    "destination": "Dest222",
                                    "mint": "Mint333",
                                    "tokenAmount": {
                                        "uiAmountString": "12.5",
                                        "decimals": 6,
                                        "amount": "12500000",
                                    },
                                },
                            },
                        }
                    ]
                }
            },
        },
    }


def _status(state: str) -> dict:
    return {
        "jsonrpc": "2.0",
        "id": 1,
        "result": {"value": [{"confirmationStatus": state, "err": None, "slot": 42}]},
    }


def _router(tx_payload):
    def handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content)
        if body["method"] == "getSignatureStatuses":
            return httpx.Response(200, json=_status("confirmed"))
        assert body["params"][1]["encoding"] == "jsonParsed"
        return httpx.Response(200, json=tx_payload)

    return handler


@pytest.mark.asyncio
async def test_confirmed_transaction():
    reader = _reader(_router(_tx()))
    result = await reader.get_transaction("1" * 88)
    assert result.status == "confirmed"
    assert result.slot == 42
    assert result.fee_lamports == 5000
    assert result.transfers[0].amount == "12.5"
    assert result.transfers[0].destination == "Dest222"
    assert result.transfers[0].mint == "Mint333"
    assert "cluster=devnet" in result.explorer_url


@pytest.mark.asyncio
async def test_failed_transaction():
    reader = _reader(_router(_tx(err={"InstructionError": [0, "Custom"]})))
    result = await reader.get_transaction("2" * 88)
    assert result.status == "failed"


@pytest.mark.asyncio
async def test_not_found():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"jsonrpc": "2.0", "id": 1, "result": None})

    reader = _reader(handler)
    result = await reader.get_transaction("3" * 88)
    assert result.status == "not_found"
    assert result.explorer_url


@pytest.mark.asyncio
async def test_node_unavailable():
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("down")

    reader = _reader(handler)
    result = await reader.get_transaction("4" * 88)
    assert result.status == "unavailable"
    assert result.transfers == []


@pytest.mark.asyncio
async def test_invalid_signature_does_not_call_rpc():
    called = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        called["n"] += 1
        return httpx.Response(200, json={"result": None})

    reader = _reader(handler)
    result = await reader.get_transaction("pas une signature")
    assert result.status == "invalid_signature"
    assert called["n"] == 0


@pytest.mark.integration
@pytest.mark.asyncio
async def test_devnet_answers():
    reader = SolanaReader("https://api.devnet.solana.com", "devnet", timeout=20)
    info = await reader.get_account_info("11111111111111111111111111111111")
    assert info.status in {"ok", "not_found"}
