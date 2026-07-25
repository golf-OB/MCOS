from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Mapping, Protocol


@dataclass(frozen=True)
class LobeResult:
    response: str
    confidence: float
    knowledge_gap: str | None = None


class LinguisticLobe(Protocol):
    def respond(
        self,
        prompt: str,
        cognitive_context: Mapping[str, Any] | None = None,
    ) -> LobeResult:
        """Produce a response for the current prompt."""
