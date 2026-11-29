from datetime import datetime, timezone
from decimal import Decimal
from typing import Any
from uuid import UUID

from app.core.exceptions import AppError
from app.models.enums import ProjectStatus, TrancheStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.dossier import DossierAction, DossierCreate
from app.schemas.project import ProjectCreate, ProjectOut
from app.services.notification_service import notify, notify_role
from app.services.project_service import (
    create_project,
    get_project,
    get_visible_project,
    list_projects,
    update_project,
)
from app.services.solana_service import prepare_release
from app.services.supplier_service import list_project_suppliers
from app.services.supabase_client import get_supabase_service
from app.schemas.project import ProjectUpdate

_LOME_LAT = 6.1375
_LOME_LNG = 1.2123
_PENDING_WALLET = "1" * 44


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _ui(project: ProjectOut | dict) -> dict[str, Any]:
    if isinstance(project, ProjectOut):
        return dict(project.ui_state or {})
    return dict(project.get("ui_state") or {})


def _save_ui(project_id: UUID, ui: dict[str, Any]) -> None:
    get_supabase_service().table("projects").update({"ui_state": ui}).eq(
        "id", str(project_id)
    ).execute()


def _merge_ui(project_id: UUID, patch: dict[str, Any]) -> dict[str, Any]:
    project = get_project(project_id)
    ui = _ui(project)
    ui.update(patch)
    _save_ui(project_id, ui)
    return ui


def supplier_id_for_profile(profile_id: UUID | str) -> UUID | None:
    rows = (
        get_supabase_service()
        .table("suppliers")
        .select("id")
        .eq("profile_id", str(profile_id))
        .limit(1)
        .execute()
    ).data or []
    if rows:
        return UUID(str(rows[0]["id"]))
    return None


def ensure_supplier_row(
    *,
    profile_id: UUID | str | None,
    phone: str | None,
    name: str,
) -> UUID:
    if profile_id:
        existing = supplier_id_for_profile(profile_id)
        if existing:
            return existing
    if phone:
        rows = (
            get_supabase_service()
            .table("suppliers")
            .select("id")
            .eq("phone", phone)
            .limit(1)
            .execute()
        ).data or []
        if rows:
            return UUID(str(rows[0]["id"]))
    result = (
        get_supabase_service()
        .table("suppliers")
        .insert(
            {
                "name": name or "Fournisseur",
                "phone": phone,
                "category": "pwa",
                "wallet_address": _PENDING_WALLET,
                "is_verified": False,
                "is_active": True,
                "profile_id": str(profile_id) if profile_id else None,
            }
        )
        .execute()
    )
    return UUID(str((result.data or [{}])[0]["id"]))


def _etape_from(status: ProjectStatus, ui: dict[str, Any], tranches: list[dict]) -> str:
    if ui.get("etape"):
        return str(ui["etape"])
    if status == ProjectStatus.COMPLETED or ui.get("clotureLe"):
        return "cloture"
    if status == ProjectStatus.REJECTED:
        return "demande"
    if any(t.get("etape") == "paye" or t.get("status") == TrancheStatus.RELEASED.value for t in tranches):
        if ui.get("livre"):
            return "livre"
        return "paye"
    if status in {
        ProjectStatus.APPROVED,
        ProjectStatus.FUNDED,
        ProjectStatus.ACTIVE,
    }:
        return "valide"
    return "demande"


def _map_tranches(rows: list[dict], ui: dict[str, Any], proofs: list[dict]) -> list[dict]:
    extras: dict[str, Any] = ui.get("tranches") or {}
    scores_from_proofs: dict[str, int] = {}
    for proof in proofs:
        tid = str(proof.get("tranche_id") or "")
        score = proof.get("lia_score")
        if tid and score is not None:
            prev = scores_from_proofs.get(tid)
            scores_from_proofs[tid] = max(int(score), prev or 0)
    mapped = []
    for row in sorted(rows, key=lambda item: int(item.get("tranche_number") or 0)):
        tid = str(row["id"])
        extra = extras.get(tid) or extras.get(str(row.get("tranche_number"))) or {}
        status = row.get("status")
        etape = extra.get("etape")
        if not etape:
            if status == TrancheStatus.RELEASED.value:
                etape = "paye"
            else:
                etape = "valide"
        score = extra.get("score")
        if tid in scores_from_proofs:
            score = scores_from_proofs[tid]
        mapped.append(
            {
                "id": tid,
                "index": int(row.get("tranche_number") or 0),
                "montant": float(row.get("amount") or 0),
                "etape": etape,
                "score": score,
                "elementsScore": extra.get("elementsScore"),
                "conversion": extra.get("conversion"),
                "referenceSolana": extra.get("referenceSolana") or row.get("solana_proof_pda"),
                "payeLe": extra.get("payeLe"),
            }
        )
    return mapped


def _to_dossier(project: ProjectOut) -> dict[str, Any]:
    client = get_supabase_service()
    ui = _ui(project)
    tranches = (
        client.table("tranches")
        .select("*")
        .eq("project_id", str(project.id))
        .execute()
    ).data or []
    proofs: list[dict] = []
    for tranche in tranches:
        proofs.extend(
            (
                client.table("proofs")
                .select("id,tranche_id,lia_score,status,captured_at")
                .eq("tranche_id", str(tranche["id"]))
                .execute()
            ).data
            or []
        )
    mapped_t = _map_tranches(tranches, ui, proofs)
    return {
        "id": str(project.id),
        "beneficiaireId": str(project.beneficiary_id),
        "fournisseurId": ui.get("fournisseurId"),
        "fournisseurExterneTel": ui.get("fournisseurExterneTel"),
        "objet": project.title,
        "montantDemande": float(project.requested_amount),
        "montantValide": ui.get("montantValide"),
        "quartier": project.location_name,
        "description": project.description,
        "resumeEchange": ui.get("resumeEchange") or "",
        "resume": ui.get("resume"),
        "etape": _etape_from(project.status, ui, mapped_t),
        "tranches": mapped_t,
        "litige": ui.get("litige"),
        "creeLe": project.created_at.isoformat()
        if hasattr(project.created_at, "isoformat")
        else str(project.created_at),
        "refus": ui.get("refus"),
        "complement": ui.get("complement"),
        "clotureLe": ui.get("clotureLe"),
        "signalementFournisseurExterne": bool(ui.get("fournisseurExterneTel")),
        "latitude": project.latitude,
        "longitude": project.longitude,
        "status": project.status.value,
    }


def get_dossier(project_id: UUID, user: CurrentUser) -> dict[str, Any]:
    return _to_dossier(get_visible_project(project_id, user))


def list_dossiers(user: CurrentUser) -> list[dict[str, Any]]:
    items, _total = list_projects(user, status=None, page=1, page_size=100)
    return [_to_dossier(item) for item in items]


def create_dossier(user: CurrentUser, payload: DossierCreate) -> dict[str, Any]:
    if user.role != UserRole.BENEFICIARY:
        raise AppError(code="FORBIDDEN", message="Seuls les bénéficiaires créent une demande.", status_code=403)
    project = create_project(
        user,
        ProjectCreate(
            title=payload.objet,
            description=payload.description,
            category="demande",
            location_name=payload.quartier,
            latitude=payload.latitude if payload.latitude is not None else _LOME_LAT,
            longitude=payload.longitude if payload.longitude is not None else _LOME_LNG,
            geofence_radius_m=200,
            requested_amount=payload.montant_demande,
            currency="FCFA",
            displayed_currency="FCFA",
        ),
    )
    ui = {
        "fournisseurId": str(payload.fournisseur_id) if payload.fournisseur_id else None,
        "fournisseurExterneTel": payload.fournisseur_externe_tel,
        "resume": payload.resume,
        "resumeEchange": payload.resume_echange
        or (
            " · ".join(
                str(payload.resume.get(k))
                for k in ("objet", "prix")
                if payload.resume and payload.resume.get(k)
            )
            if payload.resume
            else ""
        ),
        "etape": "demande",
    }
    _save_ui(project.id, ui)
    update_project(project.id, user, ProjectUpdate(status=ProjectStatus.PENDING_REVIEW))
    notify_role(
        UserRole.SPONSOR,
        "Nouveau dossier",
        f"{payload.objet} · {payload.montant_demande} FCFA",
        related_id=project.id,
    )
    if payload.fournisseur_externe_tel:
        notify_role(
            UserRole.SPONSOR,
            "Fournisseur sans compte",
            f"Dossier {project.id} signalé",
            related_id=project.id,
        )
    if payload.fournisseur_id:
        notify(
            payload.fournisseur_id,
            "Nouvelle demande",
            f"{payload.objet}",
            related_id=project.id,
        )
    return get_dossier(project.id, user)


def _require_sponsor(user: CurrentUser) -> None:
    if user.role not in {UserRole.SPONSOR, UserRole.ADMIN}:
        raise AppError(code="FORBIDDEN", message="Action réservée au financier.", status_code=403)


def apply_action(
    project_id: UUID, user: CurrentUser, payload: DossierAction
) -> dict[str, Any]:
    project = get_visible_project(project_id, user)
    ui = _ui(project)
    now = _now()
    action = payload.action

    if action == "resume":
        _merge_ui(project_id, {"resumeEchange": payload.resume or ""})
        return get_dossier(project_id, user)

    if action == "refuse":
        _require_sponsor(user)
        if not payload.motif:
            raise AppError(code="VALIDATION_ERROR", message="Motif de refus requis.", status_code=422)
        update_project(project_id, user, ProjectUpdate(status=ProjectStatus.REJECTED))
        _merge_ui(project_id, {"refus": {"motif": payload.motif, "date": now}})
        notify(project.beneficiary_id, "Demande refusée", payload.motif, related_id=project_id)
        return get_dossier(project_id, user)

    if action == "complement":
        _require_sponsor(user)
        message = payload.message or payload.motif or ""
        if not message:
            raise AppError(code="VALIDATION_ERROR", message="Message de complément requis.", status_code=422)
        _merge_ui(
            project_id,
            {
                "complement": {
                    "message": message,
                    "date": now,
                    "demandePar": str(user.id),
                }
            },
        )
        notify(project.beneficiary_id, "Complément demandé", message, related_id=project_id)
        return get_dossier(project_id, user)

    if action == "complement_fourni":
        complement = dict(ui.get("complement") or {})
        complement["photoId"] = payload.photo_id
        complement["fourniLe"] = now
        _merge_ui(project_id, {"complement": complement})
        notify_role(
            UserRole.SPONSOR,
            "Complément fourni",
            f"{project_id} · photo complémentaire jointe.",
            related_id=project_id,
        )
        return get_dossier(project_id, user)

    if action == "approve":
        _require_sponsor(user)
        return _approve(project, user, payload)

    if action == "litige":
        if ui.get("litige") and not (ui.get("litige") or {}).get("traiteLe"):
            raise AppError(code="CONFLICT", message="Un litige est déjà en cours sur ce dossier.", status_code=409)
        motif = payload.motif or ""
        description = payload.description or ""
        if not motif or not description:
            raise AppError(code="VALIDATION_ERROR", message="Motif et description requis.", status_code=422)
        _merge_ui(
            project_id,
            {
                "litige": {
                    "ouvertPar": payload.ouvert_par or user.role.value,
                    "motif": motif,
                    "description": description,
                    "ouvertLe": now,
                }
            },
        )
        notify_role(UserRole.SPONSOR, "Litige ouvert", f"{project_id} · {motif}", related_id=project_id)
        if ui.get("fournisseurId"):
            notify(ui["fournisseurId"], "Dossier gelé", f"{project_id} · {motif}", related_id=project_id)
        return get_dossier(project_id, user)

    if action == "reponse_litige":
        litige = dict(ui.get("litige") or {})
        if not litige:
            raise AppError(code="CONFLICT", message="Aucun litige en cours.", status_code=409)
        litige["reponseFournisseur"] = {
            "element": payload.element or "",
            "precision": payload.precision or "",
            "date": now,
        }
        _merge_ui(project_id, {"litige": litige})
        return get_dossier(project_id, user)

    if action == "traiter_litige":
        _require_sponsor(user)
        litige = dict(ui.get("litige") or {})
        if not litige:
            raise AppError(code="CONFLICT", message="Aucun litige en cours.", status_code=409)
        litige["traiteLe"] = now
        litige["decision"] = payload.decision or ""
        _merge_ui(project_id, {"litige": litige})
        return get_dossier(project_id, user)

    if action == "livraison":
        if (ui.get("litige") or {}).get("ouvertLe") and not (ui.get("litige") or {}).get("traiteLe"):
            raise AppError(code="CONFLICT", message="Dossier gelé par un litige.", status_code=409)
        tranches = (
            get_supabase_service()
            .table("tranches")
            .select("*")
            .eq("project_id", str(project_id))
            .execute()
        ).data or []
        extras = (ui.get("tranches") or {})
        all_paid = bool(tranches) and all(
            row.get("status") == TrancheStatus.RELEASED.value
            or (extras.get(str(row["id"])) or {}).get("etape") == "paye"
            for row in tranches
        )
        patch: dict[str, Any] = {"livre": True, "etape": "cloture" if all_paid else "livre"}
        if all_paid:
            patch["clotureLe"] = now
            update_project(project_id, user, ProjectUpdate(status=ProjectStatus.COMPLETED))
        _merge_ui(project_id, patch)
        if ui.get("fournisseurId"):
            notify(
                ui["fournisseurId"],
                "Livraison constatée",
                f"{project_id} · réception confirmée par le bénéficiaire.",
                related_id=project_id,
            )
        return get_dossier(project_id, user)

    if action == "cloture":
        _merge_ui(project_id, {"etape": "cloture", "clotureLe": now})
        update_project(project_id, user, ProjectUpdate(status=ProjectStatus.COMPLETED))
        return get_dossier(project_id, user)

    if action == "score":
        _require_sponsor(user)
        return _patch_tranche_extra(
            project_id,
            user,
            payload.tranche_index,
            {"score": payload.score, "elementsScore": payload.elements_score},
        )

    if action == "conversion":
        _require_sponsor(user)
        return _patch_tranche_extra(
            project_id,
            user,
            payload.tranche_index,
            {"conversion": payload.conversion},
        )

    if action == "release":
        return _release(project, user, payload)

    raise AppError(code="VALIDATION_ERROR", message="Action inconnue.", status_code=422)


def _patch_tranche_extra(
    project_id: UUID, user: CurrentUser, index: int | None, extra: dict[str, Any]
) -> dict[str, Any]:
    if not index:
        raise AppError(code="VALIDATION_ERROR", message="Index de tranche requis.", status_code=422)
    project = get_visible_project(project_id, user)
    ui = _ui(project)
    rows = (
        get_supabase_service()
        .table("tranches")
        .select("*")
        .eq("project_id", str(project_id))
        .execute()
    ).data or []
    match = next((row for row in rows if int(row.get("tranche_number") or 0) == index), None)
    if not match:
        raise AppError(code="NOT_FOUND", message="Tranche introuvable.", status_code=404)
    bucket = dict(ui.get("tranches") or {})
    current = dict(bucket.get(str(match["id"])) or {})
    current.update({key: value for key, value in extra.items() if value is not None})
    bucket[str(match["id"])] = current
    _merge_ui(project_id, {"tranches": bucket})
    return get_dossier(project_id, user)


def _approve(project: ProjectOut, user: CurrentUser, payload: DossierAction) -> dict[str, Any]:
    if project.status not in {ProjectStatus.PENDING_REVIEW, ProjectStatus.DRAFT}:
        raise AppError(code="CONFLICT", message="Ce dossier n'est plus en attente d'examen.", status_code=409)
    montants = payload.tranches or []
    if not payload.montant_valide or not montants:
        raise AppError(code="VALIDATION_ERROR", message="Montant validé et tranches requis.", status_code=422)
    if sum(montants) != payload.montant_valide:
        raise AppError(
            code="VALIDATION_ERROR",
            message="La somme des tranches doit égaler le montant validé.",
            status_code=422,
        )
    if payload.montant_valide > project.requested_amount:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le montant validé dépasse la demande.",
            status_code=422,
        )
    ui = _ui(project)
    supplier_uuid = None
    if ui.get("fournisseurId"):
        supplier_uuid = ensure_supplier_row(
            profile_id=ui["fournisseurId"],
            phone=None,
            name="Fournisseur PWA",
        )
    else:
        supplier_uuid = ensure_supplier_row(
            profile_id=None,
            phone=ui.get("fournisseurExterneTel"),
            name="Fournisseur hors plateforme",
        )
    links = list_project_suppliers(project.id)
    if not any(row["supplier_id"] == str(supplier_uuid) for row in links):
        get_supabase_service().table("project_suppliers").insert(
            {
                "project_id": str(project.id),
                "supplier_id": str(supplier_uuid),
                "approved_by": str(user.id),
            }
        ).execute()

    client = get_supabase_service()
    client.table("projects").update(
        {
            "status": ProjectStatus.APPROVED.value,
            "sponsor_id": str(user.id),
        }
    ).eq("id", str(project.id)).execute()

    for index, amount in enumerate(montants, start=1):
        client.table("tranches").insert(
            {
                "project_id": str(project.id),
                "supplier_id": str(supplier_uuid),
                "tranche_number": index,
                "description": f"Tranche {index}",
                "amount": str(amount),
                "currency": project.displayed_currency or "FCFA",
                "status": TrancheStatus.PENDING.value,
            }
        ).execute()

    _merge_ui(
        project.id,
        {
            "montantValide": float(payload.montant_valide),
            "etape": "valide",
            "sponsorId": str(user.id),
        },
    )
    notify(
        project.beneficiary_id,
        "Dossier approuvé",
        f"{project.id} · {payload.montant_valide} FCFA",
        related_id=project.id,
    )
    return get_dossier(project.id, user)


def _release(project: ProjectOut, user: CurrentUser, payload: DossierAction) -> dict[str, Any]:
    _require_sponsor(user)
    ui = _ui(project)
    if (ui.get("litige") or {}).get("ouvertLe") and not (ui.get("litige") or {}).get("traiteLe"):
        raise AppError(code="CONFLICT", message="Dossier gelé par litige.", status_code=409)
    rows = (
        get_supabase_service()
        .table("tranches")
        .select("*")
        .eq("project_id", str(project.id))
        .execute()
    ).data or []
    match = next(
        (row for row in rows if int(row.get("tranche_number") or 0) == payload.tranche_index),
        None,
    )
    if not match:
        raise AppError(code="NOT_FOUND", message="Tranche introuvable.", status_code=404)
    extras = (ui.get("tranches") or {}).get(str(match["id"])) or {}
    score = extras.get("score")
    proofs = (
        get_supabase_service()
        .table("proofs")
        .select("lia_score")
        .eq("tranche_id", str(match["id"]))
        .execute()
    ).data or []
    lia_scores = [int(p["lia_score"]) for p in proofs if p.get("lia_score") is not None]
    if lia_scores:
        score = max(lia_scores)
    if score is None or int(score) < 80:
        raise AppError(
            code="CONFLICT",
            message="Score de confiance insuffisant (< 80 %).",
            status_code=409,
        )
    if not extras.get("conversion"):
        raise AppError(
            code="CONFLICT",
            message="Conversion manquante (source, taux, date).",
            status_code=409,
        )
    wallet = (payload.wallet or "").strip()
    if not wallet:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Portefeuille Solana du financier requis. Aucune signature fictive n'est émise.",
            status_code=422,
        )
    try:
        chain = prepare_release(UUID(str(match["id"])), user, wallet)
    except AppError:
        raise
    except Exception as exc:
        raise AppError(
            code="CHAIN_UNAVAILABLE",
            message="Programme Solana non prêt. Aucun versement n'a été simulé.",
            status_code=503,
        ) from exc
    return {
        "dossier": get_dossier(project.id, user),
        "chain": chain,
        "confirmed": False,
        "hash": None,
        "message": "Transaction préparée. Elle n'est pas confirmée tant que /blockchain/submit puis /verify n'ont pas réussi.",
    }
