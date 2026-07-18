from __future__ import annotations

import json
from typing import Any, Callable
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from .base_lobe import LobeResult

KNOWLEDGE_GAP_PREFIX = "KNOWLEDGE_GAP:"
SYSTEM_INSTRUCTION = (
    "You are the linguistic lobe of a persistent cognitive organism. "
    "Answer with clear uncertainty. If you cannot answer reliably, start the response "
    f"with '{KNOWLEDGE_GAP_PREFIX}' followed by the subject that needs investigation."
)


class LobeUnavailableError(RuntimeError):
    """Raised when the configured local language model cannot answer."""


class OllamaLinguisticLobe:
    """Minimal synchronous adapter for Ollama's local chat API."""

    def __init__(
        self,
        model: str,
        endpoint: str,
        timeout_seconds: int = 30,
        opener: Callable[..., Any] = urlopen,
    ) -> None:
        self.model = model
        self.endpoint = endpoint.rstrip("/")
        self.timeout_seconds = timeout_seconds
        self.opener = opener

    def respond(self, prompt: str) -> LobeResult:
        request = Request(
            f"{self.endpoint}/chat",
            data=json.dumps(self._payload(prompt)).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with self.opener(request, timeout=self.timeout_seconds) as response:
                body = json.loads(response.read().decode("utf-8"))
        except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
            raise LobeUnavailableError(f"Ollama indisponivel: {error}") from error

        content = body.get("message", {}).get("content")
        if not isinstance(content, str) or not content.strip():
            raise LobeUnavailableError("Ollama respondeu sem conteudo linguistico.")
        return self._to_lobe_result(content.strip())

    def _payload(self, prompt: str) -> dict[str, Any]:
        return {
            "model": self.model,
            "stream": False,
            "messages": [
                {"role": "system", "content": SYSTEM_INSTRUCTION},
                {"role": "user", "content": prompt},
            ],
        }

    def _to_lobe_result(self, content: str) -> LobeResult:
        if not content.startswith(KNOWLEDGE_GAP_PREFIX):
            return LobeResult(response=content, confidence=0.5)

        gap_line, _, explanation = content.partition("\n")
        knowledge_gap = gap_line.removeprefix(KNOWLEDGE_GAP_PREFIX).strip()
        return LobeResult(
            response=explanation.strip() or "Conhecimento insuficiente; investigacao pendente.",
            confidence=0.0,
            knowledge_gap=knowledge_gap or "assunto nao especificado",
        )
