from __future__ import annotations

import hashlib
import json
from datetime import UTC, datetime
from typing import Any
from uuid import uuid4

SCHEMA_VERSION = "0.1"


class IntegrityError(ValueError):
    """Raised when persisted state cannot be trusted."""


def utc_now() -> str:
    return datetime.now(UTC).isoformat()


def canonical_json(data: Any) -> bytes:
    return json.dumps(
        data,
        ensure_ascii=True,
        separators=(",", ":"),
        sort_keys=True,
    ).encode("utf-8")


def document_hash(data: Any) -> str:
    return hashlib.sha256(canonical_json(data)).hexdigest()


def add_integrity_hash(document: dict[str, Any]) -> dict[str, Any]:
    payload = {key: value for key, value in document.items() if key != "integrity_hash"}
    return {**payload, "integrity_hash": document_hash(payload)}


def verify_integrity_hash(document: dict[str, Any]) -> None:
    expected_hash = document.get("integrity_hash")
    if not isinstance(expected_hash, str):
        raise IntegrityError("Checkpoint sem integrity_hash.")

    payload = {key: value for key, value in document.items() if key != "integrity_hash"}
    if document_hash(payload) != expected_hash:
        raise IntegrityError("Checkpoint com integrity_hash invalido.")


def build_event(
    event_type: str,
    origin: str,
    payload: dict[str, Any],
    *,
    cognitive_envelope: dict[str, Any],
    confidence: float = 1.0,
    correlation_id: str | None = None,
) -> dict[str, Any]:
    return {
        "schema_version": SCHEMA_VERSION,
        "event_id": str(uuid4()),
        "timestamp": utc_now(),
        "type": event_type,
        "origin": origin,
        "confidence": confidence,
        "payload": payload,
        "cognitive_envelope": cognitive_envelope,
        "context_correlation_id": correlation_id or str(uuid4()),
    }
