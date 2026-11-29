"""Écarts explicitement présents entre les documents. Ce ne sont pas des règles nouvelles."""

from dataclasses import dataclass

from app.core.text import fold


@dataclass(frozen=True)
class Notice:
    code: str
    kind: str
    text: str


_UNDEFINED = (
    "Les documents TrustFund disponibles ne définissent pas encore cette règle. "
    "Je peux présenter les options envisageables, mais une décision de l'équipe est nécessaire "
    "avant de la traiter comme une règle officielle."
)


def _has(text: str, *needles: str) -> bool:
    return all(needle in text for needle in needles)


def notices_for(query: str) -> list[Notice]:
    text = fold(query)
    found: list[Notice] = []
    if "score" in text or "80" in text or "seuil" in text:
        found.append(
            Notice(
                "contradiction:score_80",
                "contradiction",
                "Écart documenté sur le score. Le cahier des charges (section 2.2 et critère d'acceptation) "
                "exige un score d'au moins 80 % pour débloquer une étape, et dit que la méthode de calcul "
                "est à définir. Le cas d'usage propose un barème (lieu 25, reçu 25, contexte 20, temps 15, "
                "image 15), une revue entre 50 et 80, un refus sous 50, et signale lui-même que la règle "
                "on-chain « score ≥ 80 » ne coïncide pas avec l'éligibilité « > 80 » : ce point y est marqué "
                "à confirmer. Le guide consolidé demande de ne pas présenter ce seuil comme une vérité "
                "scientifique ni comme un paiement déclenché par Lia. Talk ia ne calcule pas ce score.",
            )
        )
    if _has(text, "litige") or "gele" in text or "gel " in text or text.startswith("gel"):
        found.append(
            Notice(
                "contradiction:litige_gel",
                "contradiction",
                "Écart documenté sur le litige. Le cahier (section 9.4 et critère d'acceptation) écrit qu'un "
                "litige gèle le dossier : aucune nouvelle tranche n'est débloquée tant qu'un administrateur "
                "n'a pas tranché. Les délais et les voies de recours y sont à définir. Le guide consolidé "
                "présente le gel du solde non libéré comme une recommandation d'audit, pas comme une "
                "décision d'équipe déjà confirmée pour la production. Talk ia ne gèle rien et ne tranche pas.",
            )
        )
    if any(word in text for word in ("fournisseur", "beneficiaire", "destinataire", "versement")) and any(
        word in text for word in ("paiement", "fonds", "argent", "payer", "verse", "usdc")
    ):
        found.append(
            Notice(
                "contradiction:destinataire",
                "contradiction",
                "Écart documenté sur le destinataire. Le cahier fait du paiement direct au fournisseur un "
                "objectif et un critère d'acceptation. Le cas d'usage dit que l'argent va au fournisseur, "
                "jamais au bénéficiaire. Le même cahier, dans le scénario d'événement, écrit que les fonds "
                "sont versés à l'organisateur. Le guide consolidé demande de ne pas généraliser : le "
                "destinataire autorisé doit être celui du dossier et de la tranche. Talk ia ne choisit pas "
                "le destinataire et ne verse rien.",
            )
        )
    if any(word in text for word in ("debloqu", "signer", "signature", "liberer", "attestation", "cle lia")):
        found.append(
            Notice(
                "contradiction:signature_lia",
                "contradiction",
                "Écart documenté sur le pouvoir de Lia. Le cas d'usage décrit une clé Lia qui signe "
                "l'instruction attest_score, et un paiement qui exige aussi la signature du financeur. "
                "Le guide consolidé et les règles de cet assistant interdisent à Talk ia de signer, de "
                "libérer un coffre ou d'approuver un paiement. Aucune clé de signature n'est disponible ici.",
            )
        )
    if _has(text, "delai", "litige") or _has(text, "recours"):
        found.append(Notice("undefined:delai_litige", "undefined", _UNDEFINED))
    if _has(text, "taux") or _has(text, "conversion") or _has(text, "parite"):
        found.append(Notice("undefined:taux_fcfa", "undefined", _UNDEFINED))
    if "decoupage" in text or _has(text, "repartition", "tranche") or "50/50" in text or "30/70" in text:
        found.append(Notice("undefined:decoupage_tranches", "undefined", _UNDEFINED))
    if _has(text, "conservation") or _has(text, "duree", "donnee"):
        found.append(Notice("undefined:conservation", "undefined", _UNDEFINED))
    if (_has(text, "methode") and "score" in text) or _has(text, "calcule", "score") or "ponderation" in text:
        found.append(Notice("undefined:methode_score", "undefined", _UNDEFINED))
    if "sans compte" in text or "sans wallet" in text or "numero externe" in text:
        found.append(
            Notice(
                "undefined:fournisseur_sans_compte",
                "undefined",
                "Le cahier dit à la fois que le paiement d'un fournisseur sans compte Solana est à définir "
                "et qu'un fournisseur externe peut être payé via un numéro. Le guide demande de ne pas "
                "inventer la méthode. " + _UNDEFINED,
            )
        )
    if _has(text, "nombre", "photo") or _has(text, "combien", "photo"):
        found.append(Notice("undefined:nombre_photos", "undefined", _UNDEFINED))
    # Une même question peut cumuler un écart et un point ouvert. On garde les deux.
    unique: list[Notice] = []
    seen: set[str] = set()
    for item in found:
        if item.code in seen:
            continue
        seen.add(item.code)
        unique.append(item)
    return unique
