from __future__ import annotations

from pathlib import Path
from typing import Any

from .base_lobe import LinguisticLobe
from .mock_linguistic_lobe import MockLinguisticLobe
from .ollama_linguistic_lobe import OllamaLinguisticLobe


class LobeConfigurationError(ValueError):
    """Raised when the environment cannot select a supported linguistic lobe."""


def build_linguistic_lobe(environment: dict[str, Any]) -> LinguisticLobe:
    models = environment.get("modelos")
    if not isinstance(models, dict):
        raise LobeConfigurationError("Configuracao 'modelos' ausente.")

    selection = models.get("default_linguistic_model")
    if not isinstance(selection, str) or "/" not in selection:
        raise LobeConfigurationError("default_linguistic_model invalido.")

    provider, model = selection.split("/", maxsplit=1)
    if provider == "mock" and model == "genesis":
        return MockLinguisticLobe()
    if provider == "ollama":
        return _build_ollama_lobe(model, models, environment)
    raise LobeConfigurationError(f"Provedor linguistico nao suportado no Genesis 0.1: {provider}")


def load_environment(path: Path) -> dict[str, Any]:
    import json

    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as error:
        raise LobeConfigurationError(f"Arquivo de ambiente ausente: {path}") from error
    except json.JSONDecodeError as error:
        raise LobeConfigurationError("Arquivo de ambiente invalido.") from error

    if not isinstance(data, dict):
        raise LobeConfigurationError("Ambiente precisa ser um objeto JSON.")
    return data


def _build_ollama_lobe(
    model: str,
    models: dict[str, Any],
    environment: dict[str, Any],
) -> OllamaLinguisticLobe:
    endpoints = models.get("api_endpoints")
    if not isinstance(endpoints, dict) or not isinstance(endpoints.get("ollama"), str):
        raise LobeConfigurationError("Endpoint Ollama ausente no ambiente.")

    tools = environment.get("ferramentas", {})
    timeout_seconds = tools.get("max_execution_time_seconds", 30)
    if not isinstance(timeout_seconds, int) or timeout_seconds <= 0:
        raise LobeConfigurationError("max_execution_time_seconds invalido.")
    return OllamaLinguisticLobe(model, endpoints["ollama"], timeout_seconds)
