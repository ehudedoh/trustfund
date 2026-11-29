from __future__ import annotations

import base64
import hashlib
import json
from decimal import Decimal
from pathlib import Path
from uuid import UUID

from solana.rpc.api import Client
from solana.rpc.commitment import Confirmed
from solana.rpc.types import TxOpts
from solders.instruction import AccountMeta, Instruction
from solders.keypair import Keypair
from solders.message import Message
from solders.pubkey import Pubkey
from solders.signature import Signature
from solders.transaction import Transaction

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.models.enums import (
    ProjectStatus,
    TrancheStatus,
    TransactionStatus,
    TransactionType,
    UserRole,
)
from app.schemas.auth import CurrentUser
from app.solana.encoding import (
    SYSTEM_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
    amount_to_base_units,
    associated_token_address,
    encode_approve,
    encode_attest_score,
    encode_cancel_refund,
    encode_create_project,
    encode_deposit,
    encode_release,
    encode_submit_proof,
    hex32,
    project_pda,
    tranche_pda,
    vault_pda,
)
from app.services.audit_service import record_audit
from app.services.project_service import get_project
from app.services.proof_service import get_visible_proof
from app.services.supplier_service import get_supplier
from app.services.supabase_client import get_supabase_service
from app.services.tranche_service import get_tranche_by_id
from app.services.transaction_service import (
    create_transaction,
    get_transaction,
    mark_confirmed,
    mark_failed,
    mark_submitted,
)


def _chain_unavailable(message: str) -> AppError:
    return AppError(code="CHAIN_UNAVAILABLE", message=message, status_code=503)


def _forbidden() -> AppError:
    return AppError(
        code="FORBIDDEN",
        message="Vous n'avez pas la permission d'effectuer cette action.",
        status_code=403,
    )


def require_program() -> tuple[Pubkey, Pubkey]:
    settings = get_settings()
    if not settings.solana_program_id or not settings.solana_usdc_mint:
        raise _chain_unavailable(
            "Program ID ou mint USDC manquant. Déployez le programme et configurez .env."
        )
    try:
        program = Pubkey.from_string(settings.solana_program_id.strip())
        mint = Pubkey.from_string(settings.solana_usdc_mint.strip())
    except ValueError as exc:
        raise _chain_unavailable("Program ID ou mint USDC invalide.") from exc
    try:
        account = get_rpc_client().get_account_info(program).value
    except Exception as exc:
        raise _chain_unavailable("RPC Solana indisponible.") from exc
    if account is None or not account.executable:
        raise _chain_unavailable(
            "Le programme TrustFund n'est pas déployé sur ce cluster "
            "(compte introuvable ou non exécutable)."
        )
    return program, mint


def chain_status() -> dict:
    settings = get_settings()
    program_id = (settings.solana_program_id or "").strip()
    mint = (settings.solana_usdc_mint or "").strip()
    deployed = False
    executable = False
    error = None
    if program_id:
        try:
            program = Pubkey.from_string(program_id)
            account = get_rpc_client().get_account_info(program).value
            deployed = account is not None
            executable = bool(account and account.executable)
        except Exception as exc:
            error = str(exc)
    return {
        "cluster": settings.solana_network,
        "rpc": settings.solana_rpc_url,
        "program_id": program_id or None,
        "usdc_mint": mint or None,
        "deployed": deployed,
        "executable": executable,
        "ready": executable,
        "error": error,
    }


def get_rpc_client() -> Client:
    return Client(get_settings().solana_rpc_url, commitment=Confirmed)


def parse_pubkey(value: str) -> Pubkey:
    try:
        return Pubkey.from_string(value.strip())
    except ValueError as exc:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Adresse Solana invalide.",
            status_code=422,
        ) from exc


def load_lia_keypair() -> Keypair:
    raw = get_settings().solana_lia_keypair.strip()
    if not raw:
        raise _chain_unavailable("SOLANA_LIA_KEYPAIR n'est pas configurée.")
    try:
        if raw.startswith("["):
            secret = json.loads(raw)
        else:
            secret = json.loads(Path(raw).expanduser().read_text(encoding="utf-8"))
        return Keypair.from_bytes(bytes(secret))
    except Exception as exc:
        raise _chain_unavailable("Impossible de charger la clé Lia.") from exc


def _build_unsigned(fee_payer: Pubkey, instruction: Instruction) -> str:
    try:
        blockhash = get_rpc_client().get_latest_blockhash().value.blockhash
    except Exception as exc:
        raise _chain_unavailable("RPC Solana indisponible.") from exc
    message = Message.new_with_blockhash([instruction], fee_payer, blockhash)
    tx = Transaction.new_unsigned(message)
    return base64.b64encode(bytes(tx)).decode("ascii")


def _prepare_response(tx_row, unsigned_b64: str, extra: dict) -> dict:
    return {
        "transaction_id": str(tx_row.id),
        "status": "pending_signature",
        "unsigned_transaction": unsigned_b64,
        **extra,
    }


def prepare_create_project(project_id: UUID, user: CurrentUser, wallet: str) -> dict:
    if user.role != UserRole.SPONSOR:
        raise _forbidden()
    program_id, mint = require_program()
    project = get_project(project_id)
    if project.sponsor_id not in {None, user.id}:
        raise _forbidden()
    if project.status != ProjectStatus.APPROVED:
        raise AppError(
            code="CONFLICT",
            message="Seul un projet approuvé peut être créé on-chain.",
            status_code=409,
        )
    lia = load_lia_keypair().pubkey()
    sponsor = parse_pubkey(wallet)
    wallets = _project_wallets(project_id)
    if not wallets.get("beneficiary_wallet"):
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le portefeuille Solana du bénéficiaire n'est pas enregistré. "
            "Appelez POST /blockchain/projects/{id}/wallets d'abord.",
            status_code=422,
        )
    beneficiary = parse_pubkey(wallets["beneficiary_wallet"])
    if project.sponsor_id is None:
        get_supabase_service().table("projects").update(
            {"sponsor_id": str(user.id), "sponsor_wallet": str(sponsor)}
        ).eq("id", str(project.id)).execute()
    amount = amount_to_base_units(project.requested_amount)
    project_pk, _ = project_pda(program_id, project.id)
    vault_pk, _ = vault_pda(program_id, project_pk)
    ix = Instruction(
        program_id,
        encode_create_project(project.id, amount),
        [
            AccountMeta(sponsor, True, True),
            AccountMeta(beneficiary, False, False),
            AccountMeta(lia, False, False),
            AccountMeta(mint, False, False),
            AccountMeta(project_pk, False, True),
            AccountMeta(vault_pk, False, True),
            AccountMeta(TOKEN_PROGRAM_ID, False, False),
            AccountMeta(SYSTEM_PROGRAM_ID, False, False),
        ],
    )
    unsigned = _build_unsigned(sponsor, ix)
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.CREATE_PROJECT,
        amount=Decimal("0"),
        actor_id=user.id,
        sponsor_id=user.id,
        source_wallet=str(sponsor),
        metadata={
            "project_pda": str(project_pk),
            "vault_pda": str(vault_pk),
            "instruction": "create_project",
        },
    )
    _upsert_wallet(project_id, "sponsor_wallet", str(sponsor))
    return _prepare_response(
        row,
        unsigned,
        {"project_pda": str(project_pk), "vault_pda": str(vault_pk)},
    )


def prepare_deposit(project_id: UUID, user: CurrentUser, wallet: str) -> dict:
    if user.role != UserRole.SPONSOR:
        raise _forbidden()
    program_id, mint = require_program()
    project = get_project(project_id)
    if project.sponsor_id != user.id:
        raise _forbidden()
    sponsor = parse_pubkey(wallet)
    amount = amount_to_base_units(project.requested_amount)
    project_pk, _ = project_pda(program_id, project.id)
    vault_pk, _ = vault_pda(program_id, project_pk)
    sponsor_ata = associated_token_address(sponsor, mint)
    ix = Instruction(
        program_id,
        encode_deposit(amount),
        [
            AccountMeta(sponsor, True, False),
            AccountMeta(project_pk, False, True),
            AccountMeta(vault_pk, False, True),
            AccountMeta(sponsor_ata, False, True),
            AccountMeta(TOKEN_PROGRAM_ID, False, False),
        ],
    )
    unsigned = _build_unsigned(sponsor, ix)
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.DEPOSIT,
        amount=project.requested_amount,
        actor_id=user.id,
        sponsor_id=user.id,
        source_wallet=str(sponsor),
        destination_wallet=str(vault_pk),
        metadata={"instruction": "deposit", "project_pda": str(project_pk)},
    )
    return _prepare_response(row, unsigned, {"vault_pda": str(vault_pk)})


def prepare_submit_proof(proof_id: UUID, user: CurrentUser, wallet: str) -> dict:
    proof = get_visible_proof(proof_id, user)
    if user.role != UserRole.BENEFICIARY or proof.beneficiary_id != user.id:
        raise _forbidden()
    program_id, _mint = require_program()
    tranche = get_tranche_by_id(proof.tranche_id)
    project = get_project(tranche.project_id)
    supplier = get_supplier(tranche.supplier_id)
    beneficiary = parse_pubkey(wallet)
    supplier_pk = parse_pubkey(supplier.wallet_address)
    project_pk, _ = project_pda(program_id, project.id)
    tranche_pk, _ = tranche_pda(program_id, project_pk, tranche.tranche_number)
    amount = amount_to_base_units(tranche.amount)
    proof_hash = hex32(proof.proof_hash)
    ix = Instruction(
        program_id,
        encode_submit_proof(tranche.tranche_number, amount, supplier_pk, proof_hash),
        [
            AccountMeta(beneficiary, True, True),
            AccountMeta(project_pk, False, False),
            AccountMeta(tranche_pk, False, True),
            AccountMeta(SYSTEM_PROGRAM_ID, False, False),
        ],
    )
    unsigned = _build_unsigned(beneficiary, ix)
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.SUBMIT_PROOF,
        amount=tranche.amount,
        actor_id=user.id,
        tranche_id=tranche.id,
        destination_wallet=str(tranche_pk),
        metadata={"instruction": "submit_proof", "proof_id": str(proof.id)},
    )
    return _prepare_response(row, unsigned, {"tranche_pda": str(tranche_pk)})


def attest_score(proof_id: UUID, user: CurrentUser) -> dict:
    if user.role not in {UserRole.ADMIN, UserRole.SPONSOR}:
        raise _forbidden()
    proof = get_visible_proof(proof_id, user)
    if proof.lia_score is None:
        raise AppError(
            code="CONFLICT",
            message="Aucun score Lia n'est enregistré. La phase Lia doit précéder l'attestation.",
            status_code=409,
        )
    program_id, _mint = require_program()
    lia = load_lia_keypair()
    tranche = get_tranche_by_id(proof.tranche_id)
    project = get_project(tranche.project_id)
    project_pk, _ = project_pda(program_id, project.id)
    tranche_pk, _ = tranche_pda(program_id, project_pk, tranche.tranche_number)
    attestation = hashlib.sha256(
        f"{proof.proof_hash}|{proof.lia_score}|{proof.lia_decision or ''}".encode()
    ).digest()
    ix = Instruction(
        program_id,
        encode_attest_score(tranche.tranche_number, int(proof.lia_score), attestation),
        [
            AccountMeta(lia.pubkey(), True, False),
            AccountMeta(project_pk, False, False),
            AccountMeta(tranche_pk, False, True),
        ],
    )
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.ATTEST_SCORE,
        amount=Decimal("0"),
        actor_id=user.id,
        tranche_id=tranche.id,
        metadata={"instruction": "attest_score", "proof_id": str(proof.id)},
    )
    signature = _sign_and_send(lia, ix)
    submitted = mark_submitted(row.id, signature)
    record_audit(
        action="chain.attest_score",
        resource_type="proof",
        resource_id=proof.id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"signature": signature},
    )
    return {
        "transaction_id": str(submitted.id),
        "status": submitted.status.value,
        "solana_signature": signature,
        "message": "Attestation Lia envoyée. Confirmation à vérifier via /verify.",
    }


def prepare_approve(tranche_id: UUID, user: CurrentUser, wallet: str) -> dict:
    if user.role != UserRole.SPONSOR:
        raise _forbidden()
    program_id, _mint = require_program()
    tranche = get_tranche_by_id(tranche_id)
    project = get_project(tranche.project_id)
    if project.sponsor_id != user.id:
        raise _forbidden()
    sponsor = parse_pubkey(wallet)
    project_pk, _ = project_pda(program_id, project.id)
    tranche_pk, _ = tranche_pda(program_id, project_pk, tranche.tranche_number)
    ix = Instruction(
        program_id,
        encode_approve(tranche.tranche_number),
        [
            AccountMeta(sponsor, True, False),
            AccountMeta(project_pk, False, False),
            AccountMeta(tranche_pk, False, True),
        ],
    )
    unsigned = _build_unsigned(sponsor, ix)
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.APPROVE,
        amount=Decimal("0"),
        actor_id=user.id,
        tranche_id=tranche.id,
        sponsor_id=user.id,
        metadata={"instruction": "approve"},
    )
    return _prepare_response(row, unsigned, {"tranche_pda": str(tranche_pk)})


def prepare_release(tranche_id: UUID, user: CurrentUser, wallet: str) -> dict:
    program_id, mint = require_program()
    tranche = get_tranche_by_id(tranche_id)
    project = get_project(tranche.project_id)
    if user.role not in {UserRole.SPONSOR, UserRole.ADMIN} or (
        user.role == UserRole.SPONSOR and project.sponsor_id != user.id
    ):
        raise _forbidden()
    if tranche.status == TrancheStatus.RELEASED:
        raise AppError(
            code="CONFLICT",
            message="Cette tranche a déjà été libérée.",
            status_code=409,
        )
    existing = (
        get_supabase_service()
        .table("transactions")
        .select("id,status")
        .eq("tranche_id", str(tranche.id))
        .eq("transaction_type", TransactionType.RELEASE.value)
        .execute()
    ).data or []
    if any(
        row["status"] in {TransactionStatus.SUBMITTED.value, TransactionStatus.CONFIRMED.value}
        for row in existing
    ):
        raise AppError(
            code="CONFLICT",
            message="Un décaissement est déjà en cours ou confirmé pour cette tranche.",
            status_code=409,
        )
    payer = parse_pubkey(wallet)
    supplier = get_supplier(tranche.supplier_id)
    supplier_pk = parse_pubkey(supplier.wallet_address)
    project_pk, _ = project_pda(program_id, project.id)
    vault_pk, _ = vault_pda(program_id, project_pk)
    tranche_pk, _ = tranche_pda(program_id, project_pk, tranche.tranche_number)
    supplier_ata = associated_token_address(supplier_pk, mint)
    ix = Instruction(
        program_id,
        encode_release(tranche.tranche_number),
        [
            AccountMeta(payer, True, True),
            AccountMeta(project_pk, False, True),
            AccountMeta(tranche_pk, False, True),
            AccountMeta(vault_pk, False, True),
            AccountMeta(supplier_ata, False, True),
            AccountMeta(TOKEN_PROGRAM_ID, False, False),
        ],
    )
    unsigned = _build_unsigned(payer, ix)
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.RELEASE,
        amount=tranche.amount,
        actor_id=user.id,
        tranche_id=tranche.id,
        sponsor_id=project.sponsor_id,
        supplier_id=tranche.supplier_id,
        destination_wallet=str(supplier_pk),
        metadata={"instruction": "release_tranche"},
    )
    return _prepare_response(row, unsigned, {"supplier_ata": str(supplier_ata)})


def prepare_refund(project_id: UUID, user: CurrentUser, wallet: str) -> dict:
    if user.role != UserRole.SPONSOR:
        raise _forbidden()
    program_id, mint = require_program()
    project = get_project(project_id)
    if project.sponsor_id != user.id:
        raise _forbidden()
    sponsor = parse_pubkey(wallet)
    project_pk, _ = project_pda(program_id, project.id)
    vault_pk, _ = vault_pda(program_id, project_pk)
    sponsor_ata = associated_token_address(sponsor, mint)
    ix = Instruction(
        program_id,
        encode_cancel_refund(),
        [
            AccountMeta(sponsor, True, True),
            AccountMeta(project_pk, False, True),
            AccountMeta(vault_pk, False, True),
            AccountMeta(sponsor_ata, False, True),
            AccountMeta(TOKEN_PROGRAM_ID, False, False),
        ],
    )
    unsigned = _build_unsigned(sponsor, ix)
    row = create_transaction(
        project_id=project.id,
        transaction_type=TransactionType.REFUND,
        amount=project.total_funded,
        actor_id=user.id,
        sponsor_id=user.id,
        destination_wallet=str(sponsor),
        metadata={"instruction": "cancel_refund"},
    )
    return _prepare_response(row, unsigned, {"vault_pda": str(vault_pk)})


def register_wallets(
    project_id: UUID,
    user: CurrentUser,
    *,
    beneficiary_wallet: str | None,
    sponsor_wallet: str | None,
) -> dict:
    project = get_project(project_id)
    updates: dict[str, str] = {}
    if user.role == UserRole.BENEFICIARY and project.beneficiary_id == user.id:
        if not beneficiary_wallet:
            raise AppError(
                code="VALIDATION_ERROR",
                message="beneficiary_wallet est requis.",
                status_code=422,
            )
        parse_pubkey(beneficiary_wallet)
        updates["beneficiary_wallet"] = beneficiary_wallet
    elif user.role == UserRole.SPONSOR:
        if project.sponsor_id not in {None, user.id}:
            raise _forbidden()
        if not sponsor_wallet:
            raise AppError(
                code="VALIDATION_ERROR",
                message="sponsor_wallet est requis.",
                status_code=422,
            )
        parse_pubkey(sponsor_wallet)
        updates["sponsor_wallet"] = sponsor_wallet
    elif user.role == UserRole.ADMIN:
        if beneficiary_wallet:
            parse_pubkey(beneficiary_wallet)
            updates["beneficiary_wallet"] = beneficiary_wallet
        if sponsor_wallet:
            parse_pubkey(sponsor_wallet)
            updates["sponsor_wallet"] = sponsor_wallet
    else:
        raise _forbidden()
    if updates:
        get_supabase_service().table("projects").update(updates).eq(
            "id", str(project_id)
        ).execute()
    return _project_wallets(project_id)


def submit_signed_transaction(user: CurrentUser, signed_b64: str, transaction_id: UUID) -> dict:
    tx_row = get_transaction(transaction_id, user)
    if tx_row.status not in {TransactionStatus.PENDING, TransactionStatus.FAILED}:
        raise AppError(
            code="CONFLICT",
            message="Cette transaction n'est plus en attente de signature.",
            status_code=409,
        )
    try:
        raw = base64.b64decode(signed_b64)
        signed = Transaction.from_bytes(raw)
    except Exception as exc:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Transaction signée invalide.",
            status_code=422,
        ) from exc
    require_program()
    try:
        result = get_rpc_client().send_raw_transaction(
            bytes(signed),
            opts=TxOpts(skip_preflight=False, preflight_commitment=Confirmed),
        )
        signature = str(result.value)
    except Exception as exc:
        mark_failed(tx_row.id, type(exc).__name__)
        raise AppError(
            code="CHAIN_TX_FAILED",
            message="L'envoi RPC a échoué. La transaction n'est pas confirmée.",
            status_code=502,
        ) from exc
    submitted = mark_submitted(tx_row.id, signature)
    return {
        "transaction_id": str(submitted.id),
        "status": submitted.status.value,
        "solana_signature": signature,
        "message": "Transaction soumise. Un envoi RPC réussi n'est pas une confirmation.",
    }


def verify_on_chain(transaction_id: UUID, user: CurrentUser) -> dict:
    tx_row = get_transaction(transaction_id, user)
    if not tx_row.solana_signature:
        raise AppError(
            code="CONFLICT",
            message="Aucune signature Solana n'est enregistrée.",
            status_code=409,
        )
    try:
        sig = Signature.from_string(tx_row.solana_signature)
        status = get_rpc_client().get_signature_statuses([sig]).value[0]
    except Exception as exc:
        raise _chain_unavailable("RPC Solana indisponible.") from exc
    if status is None:
        return {
            "transaction_id": str(tx_row.id),
            "status": tx_row.status.value,
            "on_chain": "unknown",
            "message": "Signature pas encore visible sur le RPC.",
        }
    if status.err is not None:
        failed = mark_failed(tx_row.id, str(status.err))
        return {
            "transaction_id": str(failed.id),
            "status": failed.status.value,
            "on_chain": "failed",
            "error": str(status.err),
        }
    confirmation = str(getattr(status, "confirmation_status", "") or "")
    confirmed = confirmation in {"confirmed", "finalized", "ConfirmationStatus.Confirmed", "ConfirmationStatus.Finalized"}
    if status.err is None and status.confirmations is None:
        confirmed = True
    if not confirmed:
        return {
            "transaction_id": str(tx_row.id),
            "status": tx_row.status.value,
            "on_chain": "submitted",
        }
    done = mark_confirmed(tx_row.id)
    _apply_confirmation(done)
    return {
        "transaction_id": str(done.id),
        "status": done.status.value,
        "on_chain": "confirmed",
        "solana_signature": done.solana_signature,
    }


def _sign_and_send(signer: Keypair, instruction: Instruction) -> str:
    try:
        rpc = get_rpc_client()
        blockhash = rpc.get_latest_blockhash().value.blockhash
        signed = Transaction.new_signed_with_payer(
            [instruction],
            signer.pubkey(),
            [signer],
            blockhash,
        )
        result = rpc.send_raw_transaction(
            bytes(signed),
            opts=TxOpts(skip_preflight=False, preflight_commitment=Confirmed),
        )
        return str(result.value)
    except Exception as exc:
        raise AppError(
            code="CHAIN_TX_FAILED",
            message="L'envoi de la transaction signée par Lia a échoué.",
            status_code=502,
        ) from exc


def _apply_confirmation(tx_row) -> None:
    client = get_supabase_service()
    if tx_row.transaction_type == TransactionType.CREATE_PROJECT:
        pda = (tx_row.metadata or {}).get("project_pda")
        client.table("projects").update(
            {"solana_project_pda": pda} if pda else {}
        ).eq("id", str(tx_row.project_id)).execute()
    elif tx_row.transaction_type == TransactionType.DEPOSIT:
        project = get_project(tx_row.project_id)
        client.table("projects").update(
            {
                "status": ProjectStatus.FUNDED.value,
                "total_funded": str(project.requested_amount),
            }
        ).eq("id", str(tx_row.project_id)).execute()
    elif tx_row.transaction_type == TransactionType.SUBMIT_PROOF:
        pda = (tx_row.metadata or {}).get("tranche_pda")
        if tx_row.tranche_id:
            client.table("tranches").update(
                {"solana_proof_pda": pda, "status": TrancheStatus.PROOF_SUBMITTED.value}
            ).eq("id", str(tx_row.tranche_id)).execute()
    elif tx_row.transaction_type == TransactionType.APPROVE:
        if tx_row.tranche_id:
            client.table("tranches").update(
                {"status": TrancheStatus.APPROVED.value}
            ).eq("id", str(tx_row.tranche_id)).execute()
    elif tx_row.transaction_type == TransactionType.RELEASE:
        if tx_row.tranche_id:
            client.table("tranches").update(
                {"status": TrancheStatus.RELEASED.value}
            ).eq("id", str(tx_row.tranche_id)).execute()
    elif tx_row.transaction_type == TransactionType.REFUND:
        client.table("projects").update(
            {"status": ProjectStatus.CANCELLED.value}
        ).eq("id", str(tx_row.project_id)).execute()


def _project_wallets(project_id: UUID) -> dict:
    result = (
        get_supabase_service()
        .table("projects")
        .select("beneficiary_wallet, sponsor_wallet")
        .eq("id", str(project_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        return {}
    return {
        "beneficiary_wallet": rows[0].get("beneficiary_wallet"),
        "sponsor_wallet": rows[0].get("sponsor_wallet"),
    }


def _upsert_wallet(project_id: UUID, field: str, value: str) -> None:
    get_supabase_service().table("projects").update({field: value}).eq(
        "id", str(project_id)
    ).execute()
