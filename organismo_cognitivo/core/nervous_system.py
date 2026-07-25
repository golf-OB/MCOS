from __future__ import annotations

from typing import Any

from .cognitive_model import UniversalCognitiveModel, validate_cognitive_envelope
from .contracts import build_event


class NervousSystem:
    """Barramento sincrono e auditavel de eventos do MVP."""

    def __init__(self, cognitive_core: UniversalCognitiveModel | None = None) -> None:
        self.events: list[dict[str, Any]] = []
        self.cognitive_core = cognitive_core or UniversalCognitiveModel()

    def publish(
        self,
        event_type: str,
        origin: str,
        payload: dict[str, Any],
        *,
        cognitive_envelope: dict[str, Any] | None = None,
        confidence: float = 1.0,
        correlation_id: str | None = None,
    ) -> dict[str, Any]:
        envelope = cognitive_envelope or self.cognitive_core.analyze(
            payload,
            origin=origin,
            kind=event_type,
            confidence=confidence,
            context={"correlation_id": correlation_id},
        )
        validate_cognitive_envelope(envelope)
        event = build_event(
            event_type,
            origin,
            payload,
            cognitive_envelope=envelope,
            confidence=confidence,
            correlation_id=correlation_id,
        )
        self.events.append(event)
        return event
