import logging
from typing import Any
from uuid import UUID

from app.models.enums import UserRole
from app.services.supabase_client import get_supabase_service

logger = logging.getLogger(__name__)


def record_audit(
    *,
    action: str,
    resource_type: str,
    resource_id: UUID | None,
    actor_id: UUID | None,
    actor_role: UserRole | str,
    metadata: dict[str, Any] | None = None,
) -> None:
    role = actor_role.value if isinstance(actor_role, UserRole) else actor_role
    try:
        get_supabase_service().table("audit_logs").insert(
            {
                "actor_id": str(actor_id) if actor_id else None,
                "actor_role": role,
                "action": action,
                "resource_type": resource_type,
                "resource_id": str(resource_id) if resource_id else None,
                "metadata": metadata or {},
            }
        ).execute()
    except Exception:
        logger.exception("Failed to write audit log for %s %s", action, resource_type)
