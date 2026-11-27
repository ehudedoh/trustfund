from enum import StrEnum


class UserRole(StrEnum):
    BENEFICIARY = "beneficiary"
    SPONSOR = "sponsor"
    SUPPLIER = "supplier"
    ADMIN = "admin"


class ProjectStatus(StrEnum):
    DRAFT = "draft"
    PENDING_REVIEW = "pending_review"
    APPROVED = "approved"
    FUNDED = "funded"
    ACTIVE = "active"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    REJECTED = "rejected"


class TrancheStatus(StrEnum):
    PENDING = "pending"
    AWAITING_PROOF = "awaiting_proof"
    PROOF_SUBMITTED = "proof_submitted"
    UNDER_REVIEW = "under_review"
    APPROVED = "approved"
    RELEASED = "released"
    REJECTED = "rejected"
    CANCELLED = "cancelled"


class ProofStatus(StrEnum):
    PENDING = "pending"
    PROCESSING = "processing"
    APPROVED = "approved"
    MANUAL_REVIEW = "manual_review"
    REJECTED = "rejected"
    FAILED = "failed"


class TransactionType(StrEnum):
    DEPOSIT = "deposit"
    RELEASE = "release"
    REFUND = "refund"


class TransactionStatus(StrEnum):
    PENDING = "pending"
    SUBMITTED = "submitted"
    CONFIRMED = "confirmed"
    FAILED = "failed"
