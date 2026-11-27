"""Brouillons fixes. Talk ia n'appelle pas le modèle et n'envoie rien."""


def drafts_for_event(event_type: str, dossier_id: str, report: dict | None) -> list[dict]:
    alerts = bool(report and report.get("possible_anomalies"))
    roles = (
        ("beneficiaire", "sms"),
        ("fournisseur", "sms"),
        ("financeur", "email"),
        ("administrateur", "email"),
    )
    drafts = []
    for role, channel in roles:
        alert = alerts and role in {"financeur", "administrateur"} and event_type == "payment_confirmed"
        drafts.append(
            {
                "audience_role": role,
                "channel": channel,
                "subject": _subject(event_type, dossier_id, alert),
                "body": draft_for(event_type, role, dossier_id, channel, report if alert else None),
                "is_alert": alert,
            }
        )
    return drafts


def draft_for(
    event_type: str,
    role: str,
    dossier_id: str,
    channel: str,
    report: dict | None,
) -> str:
    """Texte court. Le fournisseur et le bénéficiaire ne reçoivent pas le détail."""
    if report and role in {"financeur", "administrateur"}:
        facts = " ".join(item["message"] for item in report.get("possible_anomalies", []))
        return (
            f"Dossier {dossier_id}. Anomalie possible. "
            f"{facts} Vérification humaine recommandée. "
            "Ceci est un brouillon, rien n'a été envoyé."
        )
    texts = {
        "payment_confirmed": (
            f"Dossier {dossier_id}. Un paiement a été signalé. "
            "Votre dossier peut faire l'objet d'une vérification."
        ),
        "proof_submitted": f"Dossier {dossier_id}. Une preuve a été déposée. Elle n'est pas encore analysée.",
        "tranche_requested": (
            f"Dossier {dossier_id}. Une tranche a été demandée. "
            "Des preuves restent nécessaires avant tout versement."
        ),
        "tranche_validated": (
            f"Dossier {dossier_id}. Une tranche a été marquée comme examinée par le backend. "
            "Talk ia ne débloque rien."
        ),
        "dispute_opened": (
            f"Dossier {dossier_id}. Le dossier est gelé. "
            "Aucune tranche ne doit être débloquée tant qu'un administrateur n'a pas décidé."
        ),
        "delivery_confirmed": f"Dossier {dossier_id}. Une livraison a été signalée.",
    }
    body = texts.get(event_type, f"Dossier {dossier_id}. Un événement a été reçu.")
    if channel == "email":
        return body
    return body


def _subject(event_type: str, dossier_id: str, alert: bool) -> str:
    if alert:
        return f"Anomalie possible, dossier {dossier_id}"
    return f"TrustFund, dossier {dossier_id}"
