from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.models.enums import UserRole
from app.schemas.profile import ProfileOut


class CurrentUser(BaseModel):
    model_config = ConfigDict(frozen=True)

    id: UUID
    role: UserRole
    email: str | None = None
    profile: ProfileOut
