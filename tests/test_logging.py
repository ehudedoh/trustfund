"""Les journaux ne conservent pas les secrets."""

import logging

from app.main import create_app


def test_logs_redact_secrets(settings, fake_llm, caplog):
    create_app(settings=settings, llm=fake_llm)
    logger = logging.getLogger("talk_ia.audit")
    with caplog.at_level(logging.INFO):
        logger.info("fuite %s et %s", settings.internal_api_key, settings.identity_signing_secret)
    rendered = " ".join(caplog.messages)
    assert settings.internal_api_key not in rendered
    assert settings.identity_signing_secret not in rendered
    assert "[secret]" in rendered
