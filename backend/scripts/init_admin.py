"""Promote an existing profile to admin. Uses the service role. Never commit secrets."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from uuid import UUID

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.models.enums import UserRole  # noqa: E402
from app.services.profile_service import set_profile_role  # noqa: E402
from app.services.supabase_client import require_supabase  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description="Set a TrustFund profile role to admin.")
    parser.add_argument("user_id", help="UUID of the auth/profile user")
    args = parser.parse_args()

    try:
        user_id = UUID(args.user_id)
    except ValueError:
        print("user_id must be a UUID.", file=sys.stderr)
        return 1

    require_supabase()
    profile = set_profile_role(user_id, UserRole.ADMIN)
    print(f"Updated {profile.id} role={profile.role.value}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
