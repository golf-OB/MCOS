from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass
from typing import Any, Mapping
from uuid import uuid4

from .contracts import utc_now

MODEL_VERSION = "1.0"

PIPELINE_STAGES = (
    "entry",
    "classification",
    "dimension_extraction",
    "validation",
    "enrichment",
    "memory_relationship",
    "metacognitive_evaluation",
    "indexing",
    "storage",
    "learning",
    "feedback",
)

PRE_STORAGE_STAGES = PIPELINE_STAGES[:8]
DIMENSION_STATUSES = {"explicit", "derived", "unknown", "not_applicable"}


class CognitiveContractError(ValueError):
    """Raised when information tries to bypass the universal cognitive contract."""


@dataclass(frozen=True)
class EngineSpec:
    key: str
    engine: str
    layer: str
    legacy_question: str


ENGINE_SPECS = (
    EngineSpec("identity", "Identity Engine", "structural", "O que?"),
    EngineSpec("purpose", "Purpose Engine", "structural", "Para que?"),
    EngineSpec("causality", "Causality Engine", "structural", "Por que?"),
    EngineSpec("agency", "Agency Engine", "structural", "Quem?"),
    EngineSpec("process", "Process Engine", "structural", "Como?"),
    EngineSpec("resources", "Resource Engine", "structural", "Com que?"),
    EngineSpec("space", "Spatial Engine", "structural", "Onde?"),
    EngineSpec("time", "Temporal Engine", "structural", "Quando?"),
    EngineSpec("scale", "Scale Engine", "structural", "Quanto?"),
    EngineSpec("obstacles", "Obstacle Engine", "analytical", "O que impede?"),
    EngineSpec("evidence", "Evidence Engine", "analytical", "Como saber?"),
    EngineSpec("consequences", "Consequence Engine", "analytical", "E depois?"),
    EngineSpec("confidence", "Confidence Engine", "metacognitive", "Qual o grau de certeza?"),
    EngineSpec("probability", "Probability Engine", "metacognitive", "Qual a chance?"),
    EngineSpec("priority", "Priority Engine", "metacognitive", "Merece atencao agora?"),
    EngineSpec("alternatives", "Alternative Engine", "metacognitive", "Existe opcao melhor?"),
)

ENGINE_BY_KEY = {spec.key: spec for spec in ENGINE_SPECS}
REQUIRED_DIMENSIONS = tuple(ENGINE_BY_KEY)


def _bounded_score(value: Any, default: float) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return default
    return max(0.0, min(1.0, float(value)))


def _summary(content: Any) -> str:
    if isinstance(content, str):
        normalized = " ".join(content.split())
        return normalized[:240]
    if isinstance(content, Mapping):
        return f"Structured object with fields: {', '.join(sorted(map(str, content.keys())))}"
    if isinstance(content, (list, tuple, set)):
        return f"Collection with {len(content)} item(s)"
    return str(content)[:240]


class UniversalCognitiveModel:
    """Runs every information unit through permanent universal cognitive engines."""

    def analyze(
        self,
        content: Any,
        *,
        origin: str,
        kind: str = "information",
        context: Mapping[str, Any] | None = None,
        confidence: float | None = None,
        evidence_refs: list[str] | None = None,
        timestamp: str | None = None,
    ) -> dict[str, Any]:
        context_data = dict(context or {})
        dimension_hints = context_data.get("dimensions", {})
        if not isinstance(dimension_hints, Mapping):
            raise CognitiveContractError("context.dimensions must be an object.")

        observed_at = timestamp or utc_now()
        base_confidence = _bounded_score(confidence, 0.5)
        refs = [str(item) for item in (evidence_refs or context_data.get("evidence_refs", []))]
        dimensions = {
            spec.key: self._run_engine(
                spec,
                content=content,
                origin=origin,
                kind=kind,
                context=context_data,
                hints=dimension_hints,
                confidence=base_confidence,
                evidence_refs=refs,
                timestamp=observed_at,
            )
            for spec in ENGINE_SPECS
        }

        missing = [
            key
            for key, dimension in dimensions.items()
            if dimension["status"] == "unknown"
        ]
        explicit_or_derived = len(REQUIRED_DIMENSIONS) - len(missing)
        envelope = {
            "model": "Universal Cognitive Model",
            "model_version": MODEL_VERSION,
            "envelope_id": str(uuid4()),
            "created_at": observed_at,
            "origin": origin,
            "classification": {
                "kind": kind,
                "content_type": type(content).__name__,
                "sensitivity": context_data.get("sensitivity", "unclassified"),
            },
            "dimensions": dimensions,
            "relationships": {
                "memory_refs": [str(item) for item in context_data.get("memory_refs", [])],
                "correlation_id": context_data.get("correlation_id"),
            },
            "metacognition": {
                "coverage": round(explicit_or_derived / len(REQUIRED_DIMENSIONS), 4),
                "overall_confidence": dimensions["confidence"]["value"],
                "estimated_probability": dimensions["probability"]["value"],
                "priority_score": dimensions["priority"]["value"],
                "alternatives_considered": dimensions["alternatives"]["value"],
                "missing_dimensions": missing,
            },
            "indexes": self._build_indexes(dimensions, kind, origin, observed_at),
            "pipeline": [
                {
                    "stage": stage,
                    "status": "completed" if stage in PRE_STORAGE_STAGES else "pending",
                    "completed_at": observed_at if stage in PRE_STORAGE_STAGES else None,
                }
                for stage in PIPELINE_STAGES
            ],
        }
        validate_cognitive_envelope(envelope, ready_for_storage=True)
        return envelope

    def advance(self, envelope: Mapping[str, Any], stage: str) -> dict[str, Any]:
        if stage not in PIPELINE_STAGES:
            raise CognitiveContractError(f"Unknown cognitive pipeline stage: {stage}")

        advanced = deepcopy(dict(envelope))
        pipeline = advanced.get("pipeline")
        if not isinstance(pipeline, list):
            raise CognitiveContractError("Cognitive envelope has no valid pipeline.")

        target_index = PIPELINE_STAGES.index(stage)
        for index in range(target_index):
            if pipeline[index].get("status") != "completed":
                raise CognitiveContractError(
                    f"Pipeline stage '{stage}' cannot precede '{PIPELINE_STAGES[index]}'."
                )

        pipeline[target_index]["status"] = "completed"
        pipeline[target_index]["completed_at"] = utc_now()
        validate_cognitive_envelope(advanced)
        return advanced

    def _run_engine(
        self,
        spec: EngineSpec,
        *,
        content: Any,
        origin: str,
        kind: str,
        context: Mapping[str, Any],
        hints: Mapping[str, Any],
        confidence: float,
        evidence_refs: list[str],
        timestamp: str,
    ) -> dict[str, Any]:
        if spec.key in hints:
            value = hints[spec.key]
            status = "explicit"
        else:
            value, status = self._derive(
                spec.key,
                content=content,
                origin=origin,
                kind=kind,
                context=context,
                confidence=confidence,
                evidence_refs=evidence_refs,
                timestamp=timestamp,
            )

        return {
            "engine": spec.engine,
            "layer": spec.layer,
            "legacy_question": spec.legacy_question,
            "status": status,
            "value": value,
            "confidence": confidence if status != "unknown" else 0.0,
            "evidence_refs": evidence_refs if spec.key == "evidence" else [],
        }

    @staticmethod
    def _derive(
        key: str,
        *,
        content: Any,
        origin: str,
        kind: str,
        context: Mapping[str, Any],
        confidence: float,
        evidence_refs: list[str],
        timestamp: str,
    ) -> tuple[Any, str]:
        aliases = {
            "purpose": ("purpose", "goal"),
            "causality": ("cause", "reason", "motivation"),
            "process": ("process", "method", "procedure"),
            "resources": ("resources", "dependencies", "tools"),
            "space": ("space", "environment", "location"),
            "scale": ("scale", "quantity", "cost"),
            "obstacles": ("obstacles", "risks", "constraints"),
            "consequences": ("consequences", "impact", "effects"),
        }
        for alias in aliases.get(key, ()):
            if alias in context:
                return context[alias], "explicit"

        if key == "identity":
            return {"kind": kind, "summary": _summary(content)}, "derived"
        if key == "agency":
            actors = [origin, *[str(item) for item in context.get("actors", [])]]
            return list(dict.fromkeys(actors)), "derived"
        if key == "time":
            return {"observed_at": timestamp, "sequence": context.get("sequence")}, "derived"
        if key == "scale":
            size = len(content) if hasattr(content, "__len__") else 1
            return {"item_count": size if not isinstance(content, str) else 1, "character_count": len(str(content))}, "derived"
        if key == "evidence":
            if evidence_refs:
                return {"references": evidence_refs}, "explicit"
            return {"references": [], "gap": "No evidence reference supplied"}, "unknown"
        if key == "confidence":
            return confidence, "explicit" if "confidence" in context else "derived"
        if key == "probability":
            return _bounded_score(context.get("probability"), confidence), "explicit" if "probability" in context else "derived"
        if key == "priority":
            urgency = str(context.get("urgency", "")).lower()
            urgency_scores = {"baixa": 0.25, "media": 0.5, "alta": 0.75, "critica": 1.0}
            return _bounded_score(context.get("priority"), urgency_scores.get(urgency, 0.5)), "derived"
        if key == "alternatives":
            alternatives = context.get("alternatives")
            if isinstance(alternatives, list):
                return alternatives, "explicit"
            return ["request_more_context", "investigate", "defer_or_take_no_action"], "derived"
        return None, "unknown"

    @staticmethod
    def _build_indexes(
        dimensions: Mapping[str, Mapping[str, Any]],
        kind: str,
        origin: str,
        timestamp: str,
    ) -> list[str]:
        priority = dimensions["priority"]["value"]
        priority_band = "high" if priority >= 0.7 else "medium" if priority >= 0.4 else "low"
        unknown = sorted(
            key for key, value in dimensions.items() if value["status"] == "unknown"
        )
        return [
            f"identity:{kind}",
            f"agent:{origin}",
            f"time:{timestamp[:10]}",
            f"priority:{priority_band}",
            *(f"unknown:{key}" for key in unknown),
        ]


def validate_cognitive_envelope(
    envelope: Mapping[str, Any],
    *,
    ready_for_storage: bool = False,
) -> None:
    if envelope.get("model") != "Universal Cognitive Model":
        raise CognitiveContractError("Unsupported or absent cognitive model.")
    if envelope.get("model_version") != MODEL_VERSION:
        raise CognitiveContractError("Unsupported cognitive model version.")

    dimensions = envelope.get("dimensions")
    if not isinstance(dimensions, Mapping):
        raise CognitiveContractError("Cognitive dimensions must be an object.")
    if set(dimensions) != set(REQUIRED_DIMENSIONS):
        missing = sorted(set(REQUIRED_DIMENSIONS) - set(dimensions))
        extra = sorted(set(dimensions) - set(REQUIRED_DIMENSIONS))
        raise CognitiveContractError(
            f"Cognitive dimensions mismatch; missing={missing}, extra={extra}."
        )

    for key, spec in ENGINE_BY_KEY.items():
        dimension = dimensions[key]
        if not isinstance(dimension, Mapping):
            raise CognitiveContractError(f"Dimension '{key}' must be an object.")
        if dimension.get("engine") != spec.engine or dimension.get("layer") != spec.layer:
            raise CognitiveContractError(f"Dimension '{key}' is bound to the wrong engine.")
        if dimension.get("status") not in DIMENSION_STATUSES:
            raise CognitiveContractError(f"Dimension '{key}' has an invalid status.")
        score = dimension.get("confidence")
        if isinstance(score, bool) or not isinstance(score, (int, float)) or not 0.0 <= score <= 1.0:
            raise CognitiveContractError(f"Dimension '{key}' has invalid confidence.")
        if dimension.get("status") == "unknown" and dimension.get("value") not in (None, [], {}):
            if key != "evidence":
                raise CognitiveContractError(f"Unknown dimension '{key}' cannot claim a value.")

    pipeline = envelope.get("pipeline")
    if not isinstance(pipeline, list) or len(pipeline) != len(PIPELINE_STAGES):
        raise CognitiveContractError("Cognitive pipeline is incomplete.")
    if tuple(item.get("stage") for item in pipeline) != PIPELINE_STAGES:
        raise CognitiveContractError("Cognitive pipeline order is invalid.")
    if ready_for_storage:
        incomplete = [
            item["stage"]
            for item in pipeline[: len(PRE_STORAGE_STAGES)]
            if item.get("status") != "completed"
        ]
        if incomplete:
            raise CognitiveContractError(
                f"Information is not ready for memory; incomplete stages={incomplete}."
            )
