"""Liste les modèles Gemini réellement autorisés par la clé du fichier .env."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.core.config import get_settings  # noqa: E402


def main() -> None:
    settings = get_settings()
    if not settings.gemini_api_key:
        print("GEMINI_API_KEY absente.")
        sys.exit(1)
    from google import genai

    client = genai.Client(api_key=settings.gemini_api_key)
    for model in client.models.list():
        actions = ",".join(model.supported_actions or [])
        if "generateContent" in actions:
            print(f"{model.name} | {actions}")


if __name__ == "__main__":
    main()
