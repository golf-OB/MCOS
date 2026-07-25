from __future__ import annotations

from typing import Any, Mapping

from .base_lobe import LobeResult


class MockLinguisticLobe:
    """Lobulo deterministico usado para provar humildade epistemica."""

    def respond(
        self,
        prompt: str,
        cognitive_context: Mapping[str, Any] | None = None,
    ) -> LobeResult:
        return LobeResult(
            response=(
                "Nao possuo informacao confiavel sobre este termo no meu modelo operacional. "
                "Registrei uma investigacao para continuar depois."
            ),
            confidence=0.0,
            knowledge_gap=prompt,
        )
