"""Registre d'outils. Un outil hors liste, hors rôle ou hors schéma n'est pas exécuté."""

from pydantic import BaseModel, ValidationError

from app.core.logging import log_tool_call


class Tool:
    def __init__(
        self,
        name: str,
        description: str,
        args_model: type[BaseModel],
        allowed_roles: set[str],
        level: str,
        handler,
    ) -> None:
        self.name = name
        self.description = description
        self.args_model = args_model
        self.allowed_roles = allowed_roles
        self.level = level
        self.handler = handler

    def spec(self) -> dict:
        schema = self.args_model.model_json_schema()
        schema.pop("title", None)
        return {
            "name": self.name,
            "description": self.description,
            "parameters": schema,
        }


class ToolRegistry:
    def __init__(self, tools: list[Tool]) -> None:
        self._tools = {tool.name: tool for tool in tools}

    def specs_for(self, role: str) -> list[dict]:
        return [tool.spec() for tool in self._tools.values() if role in tool.allowed_roles]

    async def execute(self, name: str, role: str, arguments: dict, request_id: str) -> dict:
        tool = self._tools.get(name)
        if tool is None:
            log_tool_call(request_id, name, role, "unknown")
            return {"status": "error", "error": "unknown_tool"}
        if role not in tool.allowed_roles:
            log_tool_call(request_id, name, role, "forbidden")
            return {
                "status": "forbidden",
                "message": "Votre dossier fait l'objet d'une vérification.",
            }
        try:
            parsed = tool.args_model.model_validate(arguments or {})
        except ValidationError:
            log_tool_call(request_id, name, role, "invalid_arguments")
            return {"status": "invalid_arguments"}
        result = await tool.handler(parsed)
        if not isinstance(result, dict):
            result = {"status": "ok", "result": result}
        log_tool_call(request_id, name, role, result.get("status", "ok"))
        return result
