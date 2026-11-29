"""Intégration Gemini via le SDK google-genai. Le nom du modèle vient des paramètres."""

import base64
import json
import logging

from app.core.config import Settings
from app.core.errors import LLMError, map_provider_exception
from app.llm.base import LLMMessage, LLMProvider, LLMRequest, LLMResponse, LLMUsage, ToolCall

logger = logging.getLogger("talk_ia.llm")


class GeminiProvider(LLMProvider):
    """Un appel generate_content par tour. Talk ia exécute lui-même les outils."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.model = settings.talk_ia_model_name
        self._client = None

    def _sdk(self):
        if not self.settings.gemini_api_key:
            raise LLMError("invalid_key")
        if self._client is None:
            from google import genai
            from google.genai import types

            timeout_ms = max(1, int(self.settings.llm_timeout_seconds * 1000))
            self._client = genai.Client(
                api_key=self.settings.gemini_api_key,
                http_options=types.HttpOptions(timeout=timeout_ms),
            )
        return self._client

    async def generate(self, request: LLMRequest) -> LLMResponse:
        from google.genai import types

        client = self._sdk()
        config_kwargs: dict = {
            "system_instruction": request.system,
            "temperature": 0.3,
        }
        if request.tools:
            declarations = [
                types.FunctionDeclaration(
                    name=tool.name,
                    description=tool.description,
                    parameters_json_schema=tool.parameters,
                )
                for tool in request.tools
            ]
            config_kwargs["tools"] = [types.Tool(function_declarations=declarations)]
            config_kwargs["automatic_function_calling"] = types.AutomaticFunctionCallingConfig(
                disable=True
            )
        try:
            contents = _contents(request.messages)
            if request.attachments:
                contents = _with_attachments(contents, request.attachments)
            response = await client.aio.models.generate_content(
                model=self.model,
                contents=contents,
                config=types.GenerateContentConfig(**config_kwargs),
            )
        except LLMError:
            raise
        except Exception as exc:
            logger.warning("llm_error type=%s", type(exc).__name__)
            raise map_provider_exception(exc) from None
        return _parse(response, self.model)


def _with_attachments(contents: list, attachments) -> list:
    """Ajoute les pièces jointes comme octets réels dans un message utilisateur.

    Le cœur a déjà validé le type MIME, la taille et le format. Aucune URL
    arbitraire n'est transmise au fournisseur.
    """
    from google.genai import types

    parts = [
        types.Part.from_bytes(data=item.data, mime_type=item.mime_type)
        for item in attachments
    ]
    return [*contents, types.Content(role="user", parts=parts)]


def _contents(messages: list[LLMMessage]) -> list:
    from google.genai import types

    contents = []
    for message in messages:
        if message.role == "tool":
            payload = _as_dict(message.content)
            contents.append(
                types.Content(
                    role="user",
                    parts=[
                        types.Part.from_function_response(
                            name=message.tool_name or "outil",
                            response=payload,
                        )
                    ],
                )
            )
            continue
        if message.role == "assistant" and message.tool_calls:
            parts = []
            for call in message.tool_calls:
                part = types.Part.from_function_call(name=call.name, args=call.arguments)
                if call.thought_signature:
                    part.thought_signature = base64.b64decode(call.thought_signature)
                parts.append(part)
            if message.content:
                parts.append(types.Part.from_text(text=message.content))
            contents.append(types.Content(role="model", parts=parts))
            continue
        role = "model" if message.role == "assistant" else "user"
        contents.append(
            types.Content(role=role, parts=[types.Part.from_text(text=message.content or "")])
        )
    return contents


def _as_dict(content: str) -> dict:
    try:
        loaded = json.loads(content)
    except json.JSONDecodeError:
        return {"result": content}
    if isinstance(loaded, dict):
        return loaded
    return {"result": loaded}


def _parse(response, model: str) -> LLMResponse:
    feedback = getattr(response, "prompt_feedback", None)
    if feedback is not None and getattr(feedback, "block_reason", None):
        raise LLMError("blocked")
    calls: list[ToolCall] = []
    candidates = getattr(response, "candidates", None) or []
    if candidates and getattr(candidates[0], "content", None):
        for part in candidates[0].content.parts or []:
            function_call = getattr(part, "function_call", None)
            if not function_call or not function_call.name:
                continue
            signature = getattr(part, "thought_signature", None)
            encoded = base64.b64encode(signature).decode("ascii") if signature else None
            calls.append(
                ToolCall(
                    name=function_call.name,
                    arguments=dict(function_call.args or {}),
                    call_id=getattr(function_call, "id", None),
                    thought_signature=encoded,
                )
            )
    text = ""
    try:
        text = response.text or ""
    except Exception:
        text = ""
    if not calls and not text.strip():
        raise LLMError("empty")
    usage = None
    meta = getattr(response, "usage_metadata", None)
    if meta is not None:
        usage = LLMUsage(
            prompt_tokens=getattr(meta, "prompt_token_count", None),
            output_tokens=getattr(meta, "candidates_token_count", None),
        )
    return LLMResponse(text=text, tool_calls=calls, usage=usage, model=model)
