from __future__ import annotations

from typing import Any

from .contracts import build_event


class NervousSystem:
    """Barramento sincrono e auditavel de eventos do MVP."""

    def __init__(self) -> None:
        self.events: list[dict[str, Any]] = []

    def publish(
        self,
        event_type: str,
        origin: str,
        payload: dict[str, Any],
        *,
        confidence: float = 1.0,
        correlation_id: str | None = None,
    ) -> dict[str, Any]:
        event = build_event(
            event_type,
            origin,
            payload,
            confidence=confidence,
            correlation_id=correlation_id,
        )
        self.events.append(event)
        return event
