"""Règles R01 à R07 : déclenchée, non déclenchée, ignorée."""

from datetime import datetime, timezone
from decimal import Decimal

import pytest

from app.anomalies.rules import RULE_IDS, RuleContext, evaluate

WHEN = datetime(2026, 3, 1, tzinfo=timezone.utc)
BEFORE = datetime(2026, 2, 1, tzinfo=timezone.utc)
AFTER = datetime(2026, 3, 2, tzinfo=timezone.utc)


def _ctx(**kwargs) -> RuleContext:
    base = dict(
        dossier_id="d1",
        data_source="backend",
        amount_tolerance=Decimal("0.01"),
        confidence_threshold=80,
    )
    base.update(kwargs)
    return RuleContext(**base)


def _state(report, rule_id: str) -> str:
    if any(item.rule_id == rule_id for item in report.possible_anomalies):
        return "hit"
    if any(item.rule_id == rule_id for item in report.rules_skipped):
        return "skip"
    return "clear"


@pytest.mark.parametrize(
    ("kwargs", "rule_id", "expected"),
    [
        ({"expected_amount": "10", "onchain_amount": "10.02"}, "R01_amount_mismatch", "hit"),
        ({"expected_amount": "10", "onchain_amount": "10.01"}, "R01_amount_mismatch", "clear"),
        ({}, "R01_amount_mismatch", "skip"),
        (
            {
                "supplier_payment_address": "Fournisseur",
                "onchain_destinations": ["Autre"],
                "onchain_status": "finalized",
            },
            "R02_recipient_mismatch",
            "hit",
        ),
        (
            {
                "supplier_payment_address": "Fournisseur",
                "onchain_destinations": ["Fournisseur"],
                "onchain_status": "finalized",
            },
            "R02_recipient_mismatch",
            "clear",
        ),
        ({}, "R02_recipient_mismatch", "skip"),
        ({"signature": "sig", "onchain_status": "failed"}, "R03_tx_failed_or_missing", "hit"),
        ({"signature": "sig", "onchain_status": "not_found"}, "R03_tx_failed_or_missing", "hit"),
        ({"signature": "sig", "onchain_status": "finalized"}, "R03_tx_failed_or_missing", "clear"),
        ({}, "R03_tx_failed_or_missing", "skip"),
        (
            {"signature": "sig", "signature_other_dossiers": ["autre"]},
            "R04_signature_reused",
            "hit",
        ),
        ({"signature": "sig", "signature_other_dossiers": []}, "R04_signature_reused", "clear"),
        ({"signature": "sig"}, "R04_signature_reused", "skip"),
        (
            {"tranche_requested_or_paid": True, "previous_proof_count": 0},
            "R05_tranche_without_proof",
            "hit",
        ),
        (
            {"tranche_requested_or_paid": True, "previous_proof_count": 2},
            "R05_tranche_without_proof",
            "clear",
        ),
        ({"tranche_requested_or_paid": True}, "R05_tranche_without_proof", "skip"),
        (
            {"order_date": WHEN, "proof_timestamps": [BEFORE]},
            "R06_proof_before_order",
            "hit",
        ),
        (
            {"order_date": WHEN, "proof_timestamps": [AFTER]},
            "R06_proof_before_order",
            "clear",
        ),
        ({"order_date": WHEN}, "R06_proof_before_order", "skip"),
        (
            {"payment_exists": True, "confidence_score": 42},
            "R07_payment_with_low_score",
            "hit",
        ),
        (
            {"payment_exists": True, "confidence_score": 90},
            "R07_payment_with_low_score",
            "clear",
        ),
        ({"payment_exists": True}, "R07_payment_with_low_score", "skip"),
    ],
)
def test_each_rule(kwargs, rule_id, expected):
    report = evaluate(_ctx(**kwargs))
    assert _state(report, rule_id) == expected


def test_not_connected_skips_every_rule():
    report = evaluate(_ctx(data_source="not_connected", expected_amount="10", onchain_amount="99"))
    assert [item.rule_id for item in report.rules_skipped] == list(RULE_IDS)
    assert report.possible_anomalies == []
    assert all(item.reason == "not_connected" for item in report.rules_skipped)


def test_node_unavailable_does_not_invent_a_result():
    report = evaluate(_ctx(chain_skip_reason="node_unavailable", signature="sig"))
    skipped = {item.rule_id: item.reason for item in report.rules_skipped}
    assert skipped["R01_amount_mismatch"] == "node_unavailable"
    assert skipped["R03_tx_failed_or_missing"] == "node_unavailable"
    assert report.possible_anomalies == []


def test_report_has_no_accusation_vocabulary():
    report = evaluate(
        _ctx(
            expected_amount="10",
            onchain_amount="50",
            supplier_payment_address="A",
            onchain_destinations=["B"],
            onchain_status="finalized",
            signature="sig",
            signature_other_dossiers=["autre"],
            tranche_requested_or_paid=True,
            previous_proof_count=0,
            order_date=WHEN,
            proof_timestamps=[BEFORE],
            payment_exists=True,
            confidence_score=10,
        )
    )
    text = " ".join(item.message for item in report.possible_anomalies).lower()
    for forbidden in ("fraude", "fraudeur", "voleur", "escroc", "coupable"):
        assert forbidden not in text
    assert "anomalie possible" in text
    assert "vérification humaine" in text
    assert report.requires_human_review is True
    assert "vérification humaine" in report.disclaimer.lower()


def test_extended_document_and_financial_rules():
    report = evaluate(
        _ctx(
            document_inconsistencies=["anomalie possible : total incorrect"],
            document_duplicate_of="facture_01.pdf",
            budget_variance=Decimal("150.00"),
        )
    )
    hit_ids = {item.rule_id for item in report.possible_anomalies}
    assert "R08_document_inconsistency" in hit_ids
    assert "R09_document_duplicate" in hit_ids
    assert "R10_financial_variance" in hit_ids
    assert report.requires_human_review is True
