from uuid import UUID

from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.services.supabase_client import get_supabase_service


def notify(
    user_id: UUID | str,
    title: str,
    message: str,
    *,
    related_id: UUID | str | None = None,
    ntype: str = "info",
) -> None:
    get_supabase_service().table("notifications").insert(
        {
            "user_id": str(user_id),
            "title": title,
            "message": message,
            "type": ntype,
            "related_resource_id": str(related_id) if related_id else None,
        }
    ).execute()


def notify_role(
    role: UserRole,
    title: str,
    message: str,
    *,
    related_id: UUID | str | None = None,
) -> None:
    rows = (
        get_supabase_service()
        .table("profiles")
        .select("id")
        .eq("role", role.value)
        .execute()
    ).data or []
    for row in rows:
        notify(row["id"], title, message, related_id=related_id)


def list_notifications(user: CurrentUser) -> list[dict]:
    rows = (
        get_supabase_service()
        .table("notifications")
        .select("*")
        .eq("user_id", str(user.id))
        .execute()
    ).data or []
    rows.sort(key=lambda item: item.get("created_at") or "", reverse=True)
    return [
        {
            "id": row["id"],
            "compteId": row["user_id"],
            "titre": row.get("title") or "",
            "message": row.get("message") or "",
            "date": row.get("created_at"),
            "lue": bool(row.get("is_read")),
            "dossierId": row.get("related_resource_id"),
        }
        for row in rows
    ]


def mark_read(notification_id: UUID, user: CurrentUser) -> None:
    get_supabase_service().table("notifications").update({"is_read": True}).eq(
        "id", str(notification_id)
    ).eq("user_id", str(user.id)).execute()
