import hashlib
import struct
from decimal import Decimal
from uuid import UUID

from solders.pubkey import Pubkey

TOKEN_PROGRAM_ID = Pubkey.from_string("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")
SYSTEM_PROGRAM_ID = Pubkey.from_string("11111111111111111111111111111111")
ASSOCIATED_TOKEN_PROGRAM_ID = Pubkey.from_string(
    "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
)
USDC_DECIMALS = 6


def discriminator(name: str) -> bytes:
    return hashlib.sha256(f"global:{name}".encode()).digest()[:8]


def offchain_id(project_id: UUID) -> bytes:
    return project_id.bytes


def amount_to_base_units(amount) -> int:
    value = int(
        (Decimal(str(amount)) * Decimal(10**USDC_DECIMALS)).to_integral_value()
    )
    if value <= 0:
        raise ValueError("amount must be positive")
    return value


def hex32(value: str) -> bytes:
    raw = bytes.fromhex(value)
    if len(raw) != 32:
        raise ValueError("expected 32-byte hex")
    return raw


def encode_create_project(project_id: UUID, requested_amount: int) -> bytes:
    return discriminator("create_project") + offchain_id(project_id) + struct.pack(
        "<Q", requested_amount
    )


def encode_deposit(amount: int) -> bytes:
    return discriminator("deposit") + struct.pack("<Q", amount)


def encode_submit_proof(
    tranche_index: int, amount: int, supplier: Pubkey, proof_hash: bytes
) -> bytes:
    return (
        discriminator("submit_proof")
        + struct.pack("<H", tranche_index)
        + struct.pack("<Q", amount)
        + bytes(supplier)
        + proof_hash
    )


def encode_attest_score(tranche_index: int, score: int, attestation_hash: bytes) -> bytes:
    return (
        discriminator("attest_score")
        + struct.pack("<H", tranche_index)
        + struct.pack("<B", score)
        + attestation_hash
    )


def encode_approve(tranche_index: int) -> bytes:
    return discriminator("approve") + struct.pack("<H", tranche_index)


def encode_release(tranche_index: int) -> bytes:
    return discriminator("release_tranche") + struct.pack("<H", tranche_index)


def encode_cancel_refund() -> bytes:
    return discriminator("cancel_refund")


def associated_token_address(owner: Pubkey, mint: Pubkey) -> Pubkey:
    return Pubkey.find_program_address(
        [bytes(owner), bytes(TOKEN_PROGRAM_ID), bytes(mint)],
        ASSOCIATED_TOKEN_PROGRAM_ID,
    )[0]


def project_pda(program_id: Pubkey, project_id: UUID) -> tuple[Pubkey, int]:
    return Pubkey.find_program_address(
        [b"project", offchain_id(project_id)], program_id
    )


def vault_pda(program_id: Pubkey, project: Pubkey) -> tuple[Pubkey, int]:
    return Pubkey.find_program_address([b"vault", bytes(project)], program_id)


def tranche_pda(
    program_id: Pubkey, project: Pubkey, tranche_index: int
) -> tuple[Pubkey, int]:
    return Pubkey.find_program_address(
        [b"tranche", bytes(project), struct.pack("<H", tranche_index)],
        program_id,
    )
