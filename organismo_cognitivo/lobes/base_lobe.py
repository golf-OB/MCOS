from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class LobeResult:
    response: str
    confidence: float
    knowledge_gap: str | None = None


class LinguisticLobe(Protocol):
    def respond(self, prompt: str) -> LobeResult:
        """Produce a response for the current prompt."""
