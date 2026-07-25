from __future__ import annotations

import math
import re
from copy import deepcopy
from datetime import UTC, datetime, timedelta
from typing import Any, Callable
from uuid import uuid4

from .contracts import SCHEMA_VERSION, document_hash
from .nervous_system import NervousSystem
from .storage import Storage


class PatternValidationError(ValueError):
    """Raised when a pattern would violate the NIC contract."""


class CollectiveIntelligence:
    """Deterministic pattern registry with contextual and privacy boundaries."""

    ACTIVE_THRESHOLD = 0.70
    RECENCY_HALF_LIFE_DAYS = 180.0
    MIN_AGGREGATED_CONTRIBUTORS = 3

    _SCOPE_LEVELS = {"individual", "segment", "collective"}
    _POLARITIES = {"supports", "contradicts"}
    _EFFECT_DIRECTIONS = {"positive", "negative", "neutral", "mixed"}
    _SOURCE_ID_RE = re.compile(
        r"(?:ref:[0-9a-f]{64}|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-"
        r"4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})"
    )
    _PRIVATE_KEYS = {
        "client_id",
        "customer_id",
        "email",
        "name",
        "owner_id",
        "participant_id",
        "tenant_id",
        "user_id",
    }

    def __init__(
        self,
        storage: Storage,
        nervous_system: NervousSystem,
        *,
        clock: Callable[[], datetime] | None = None,
    ) -> None:
        self.storage = storage
        self.nervous_system = nervous_system
        self._clock = clock or (lambda: datetime.now(UTC))

    def register_pattern(self, candidate: dict[str, Any]) -> dict[str, Any]:
        try:
            normalized = self._normalize_candidate(candidate)
        except PatternValidationError:
            self.nervous_system.publish(
                "collective_intelligence.pattern_rejected",
                "core.collective_intelligence",
                {"reason_code": "contract_validation_failed"},
                confidence=0.0,
            )
            raise
        now = self._now()
        pattern_key = document_hash(
            {
                "statement": normalized["statement"].casefold(),
                "metric": normalized["metric"].casefold(),
                "scope": self._scope_identity(normalized["scope"]),
                "context": normalized["context"],
                "effect": {
                    "direction": normalized["effect"]["direction"],
                    "unit": normalized["effect"]["unit"],
                },
            }
        )
        existing = self.storage.find_pattern(pattern_key)
        evidence, evidence_changed = self._merge_evidence(
            existing.get("evidence", []) if existing else [],
            normalized["evidence"],
        )
        confidence, status = self._evaluate(evidence, now)
        cognitive_envelope = self.nervous_system.cognitive_core.analyze(
            {
                "statement": normalized["statement"],
                "metric": normalized["metric"],
                "context": normalized["context"],
                "effect": normalized["effect"],
            },
            origin="core.collective_intelligence",
            kind="collective_pattern",
            confidence=confidence["score"],
            evidence_refs=[item["source_id"] for item in evidence],
            timestamp=now.isoformat(),
            context={
                "purpose": "Reuse an empirical regularity without treating it as causal proof.",
                "process": "Aggregate, qualify, retrieve and revise contextual evidence.",
                "actors": [normalized["scope"]["level"]],
                "resources": [normalized["metric"], "qualified_evidence"],
                "space": normalized["context"],
                "scale": {
                    "evidence_count": len(evidence),
                    "sample_size": sum(item["sample_size"] for item in evidence),
                },
                "obstacles": ["confounding", "scope mismatch", "evidence decay"],
                "consequences": [normalized["effect"]],
                "probability": confidence["score"],
                "alternatives": [
                    "ignore_pattern",
                    "collect_more_evidence",
                    "use_a_more_specific_scope",
                ],
            },
        )
        cognitive_envelope = self.nervous_system.cognitive_core.advance(
            cognitive_envelope,
            "storage",
        )

        pattern = {
            "schema_version": SCHEMA_VERSION,
            "pattern_id": existing["pattern_id"] if existing else str(uuid4()),
            "pattern_key": pattern_key,
            "statement": normalized["statement"],
            "metric": normalized["metric"],
            "scope": self._merge_scope(existing, normalized["scope"]),
            "context": normalized["context"],
            "effect": (
                normalized["effect"]
                if existing is None or evidence_changed
                else existing["effect"]
            ),
            "evidence": evidence,
            "confidence": confidence,
            "status": status,
            "created_at": existing["created_at"] if existing else now.isoformat(),
            "updated_at": now.isoformat(),
            "cognitive_envelope": cognitive_envelope,
        }
        self.storage.upsert_pattern(pattern)
        pattern["cognitive_envelope"] = self.nervous_system.cognitive_core.advance(
            pattern["cognitive_envelope"],
            "learning",
        )
        pattern["cognitive_envelope"] = self.nervous_system.cognitive_core.advance(
            pattern["cognitive_envelope"],
            "feedback",
        )
        self.storage.upsert_pattern(pattern)
        event_type = (
            "collective_intelligence.pattern_updated"
            if existing
            else "collective_intelligence.pattern_created"
        )
        self.nervous_system.publish(
            event_type,
            "core.collective_intelligence",
            self._public_pattern_summary(pattern),
            confidence=confidence["score"],
        )
        return deepcopy(pattern)

    def recommend(
        self,
        context: dict[str, Any],
        access_context: dict[str, Any],
        *,
        minimum_confidence: float = ACTIVE_THRESHOLD,
    ) -> list[dict[str, Any]]:
        normalized_context = self._normalize_context(context)
        if not self._is_score(minimum_confidence):
            raise PatternValidationError("minimum_confidence deve estar entre 0.0 e 1.0.")

        now = self._now()
        matches: list[dict[str, Any]] = []
        for stored_pattern in self.storage.load_patterns():
            if stored_pattern.get("status") == "retired":
                continue
            pattern = deepcopy(stored_pattern)
            pattern["confidence"], pattern["status"] = self._evaluate(
                pattern["evidence"],
                now,
            )
            if pattern["status"] == "stale" and stored_pattern["status"] != "stale":
                self.nervous_system.publish(
                    "collective_intelligence.pattern_stale",
                    "core.collective_intelligence",
                    self._public_pattern_summary(pattern),
                    confidence=pattern["confidence"]["score"],
                )
            if pattern["status"] != "active":
                continue
            if pattern["confidence"]["score"] < float(minimum_confidence):
                continue
            if not self._context_matches(pattern["context"], normalized_context):
                continue
            if not self._scope_is_visible(pattern["scope"], access_context):
                continue
            matches.append(pattern)

        priority = {"individual": 3, "segment": 2, "collective": 1}
        matches.sort(
            key=lambda pattern: (
                pattern["confidence"]["score"],
                priority[pattern["scope"]["level"]],
            ),
            reverse=True,
        )
        self.nervous_system.publish(
            "collective_intelligence.recommendation_generated",
            "core.collective_intelligence",
            {
                "pattern_ids": [pattern["pattern_id"] for pattern in matches],
                "pattern_count": len(matches),
                "minimum_confidence": float(minimum_confidence),
            },
            confidence=max(
                (pattern["confidence"]["score"] for pattern in matches),
                default=0.0,
            ),
        )
        return matches

    def _normalize_candidate(self, candidate: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(candidate, dict):
            raise PatternValidationError("Candidato a padrao deve ser um objeto.")
        self._validate_keys(
            candidate,
            {"statement", "metric", "scope", "context", "effect", "evidence"},
            "candidate",
        )

        statement = self._required_text(candidate.get("statement"), "statement")
        metric = self._required_text(candidate.get("metric"), "metric")
        scope = self._normalize_scope(candidate.get("scope"))
        context = self._normalize_context(candidate.get("context"))
        effect = self._normalize_effect(candidate.get("effect"))
        evidence = self._normalize_evidence(candidate.get("evidence"))

        privacy_payload = deepcopy(candidate)
        if scope["level"] == "individual" and isinstance(
            privacy_payload.get("scope"),
            dict,
        ):
            privacy_payload["scope"].pop("owner_id", None)
        if self._contains_private_key(privacy_payload):
            raise PatternValidationError(
                "Padroes nao podem conter identificadores individuais fora de scope.owner_id."
            )
        return {
            "statement": statement,
            "metric": metric,
            "scope": scope,
            "context": context,
            "effect": effect,
            "evidence": evidence,
        }

    def _normalize_scope(self, value: Any) -> dict[str, Any]:
        if not isinstance(value, dict):
            raise PatternValidationError("scope deve ser um objeto.")
        level = value.get("level")
        if level not in self._SCOPE_LEVELS:
            raise PatternValidationError(
                "scope.level deve ser individual, segment ou collective."
            )

        if level == "individual":
            self._validate_keys(value, {"level", "owner_id"}, "scope")
            owner_id = self._required_text(value.get("owner_id"), "scope.owner_id")
            return {"level": level, "owner_id": owner_id}

        allowed_scope_keys = (
            {"level", "segment", "aggregation"}
            if level == "segment"
            else {"level", "aggregation"}
        )
        self._validate_keys(value, allowed_scope_keys, "scope")

        aggregation = value.get("aggregation")
        if not isinstance(aggregation, dict) or aggregation.get("anonymized") is not True:
            raise PatternValidationError(
                "Escopos agregados exigem aggregation.anonymized=true."
            )
        self._validate_keys(
            aggregation,
            {"anonymized", "contributor_count"},
            "scope.aggregation",
        )
        contributor_count = aggregation.get("contributor_count")
        if (
            isinstance(contributor_count, bool)
            or not isinstance(contributor_count, int)
            or contributor_count < self.MIN_AGGREGATED_CONTRIBUTORS
        ):
            raise PatternValidationError(
                "Escopos agregados exigem pelo menos tres contribuidores."
            )
        normalized: dict[str, Any] = {
            "level": level,
            "aggregation": {
                "anonymized": True,
                "contributor_count": contributor_count,
            },
        }
        if level == "segment":
            segment = value.get("segment")
            if not isinstance(segment, dict) or not segment:
                raise PatternValidationError("Escopo segment exige segment nao vazio.")
            normalized["segment"] = self._normalize_string_mapping(
                segment,
                "scope.segment",
            )
        return normalized

    def _normalize_context(self, value: Any) -> dict[str, str | int | float | bool]:
        if not isinstance(value, dict):
            raise PatternValidationError("context deve ser um objeto.")
        normalized: dict[str, str | int | float | bool] = {}
        for key, item in value.items():
            if not isinstance(key, str) or not key.strip():
                raise PatternValidationError("Chaves de context devem ser textos nao vazios.")
            if isinstance(item, (dict, list)) or item is None:
                raise PatternValidationError("Valores de context devem ser escalares.")
            if not isinstance(item, (str, int, float, bool)):
                raise PatternValidationError("Valor de context nao suportado.")
            if (
                isinstance(item, (int, float))
                and not isinstance(item, bool)
                and not math.isfinite(float(item))
            ):
                raise PatternValidationError("Valores numericos de context devem ser finitos.")
            normalized[key.strip()] = item.strip() if isinstance(item, str) else item
        return dict(sorted(normalized.items()))

    def _normalize_effect(self, value: Any) -> dict[str, Any]:
        if not isinstance(value, dict):
            raise PatternValidationError("effect deve ser um objeto.")
        self._validate_keys(value, {"direction", "magnitude", "unit"}, "effect")
        direction = value.get("direction")
        if direction not in self._EFFECT_DIRECTIONS:
            raise PatternValidationError("effect.direction invalido.")
        magnitude = value.get("magnitude")
        if magnitude is not None and (
            isinstance(magnitude, bool) or not isinstance(magnitude, (int, float))
        ):
            raise PatternValidationError("effect.magnitude deve ser numero ou null.")
        if magnitude is not None and not math.isfinite(float(magnitude)):
            raise PatternValidationError("effect.magnitude deve ser finito.")
        unit = value.get("unit", "unspecified")
        return {
            "direction": direction,
            "magnitude": float(magnitude) if magnitude is not None else None,
            "unit": self._required_text(unit, "effect.unit"),
        }

    def _normalize_evidence(self, value: Any) -> list[dict[str, Any]]:
        if not isinstance(value, list) or not value:
            raise PatternValidationError("evidence deve conter pelo menos um item.")
        normalized: list[dict[str, Any]] = []
        source_ids: set[str] = set()
        now = self._now()
        for item in value:
            if not isinstance(item, dict):
                raise PatternValidationError("Cada evidencia deve ser um objeto.")
            self._validate_keys(
                item,
                {
                    "source_id",
                    "polarity",
                    "quality",
                    "sample_size",
                    "observed_at",
                    "method",
                },
                "evidence",
            )
            source_id = self._required_text(item.get("source_id"), "evidence.source_id")
            if self._SOURCE_ID_RE.fullmatch(source_id) is None:
                raise PatternValidationError(
                    "evidence.source_id deve ser UUID v4 ou referencia opaca ref:sha256."
                )
            if source_id in source_ids:
                raise PatternValidationError("source_id duplicado no mesmo candidato.")
            source_ids.add(source_id)
            polarity = item.get("polarity")
            if polarity not in self._POLARITIES:
                raise PatternValidationError("evidence.polarity invalida.")
            quality = item.get("quality")
            if not self._is_score(quality):
                raise PatternValidationError("evidence.quality deve estar entre 0.0 e 1.0.")
            sample_size = item.get("sample_size")
            if (
                isinstance(sample_size, bool)
                or not isinstance(sample_size, int)
                or sample_size < 1
            ):
                raise PatternValidationError("evidence.sample_size deve ser inteiro positivo.")
            observed_at = self._parse_timestamp(item.get("observed_at"))
            if observed_at > now + timedelta(minutes=5):
                raise PatternValidationError("evidence.observed_at nao pode estar no futuro.")
            normalized.append(
                {
                    "source_id": source_id,
                    "polarity": polarity,
                    "quality": float(quality),
                    "sample_size": sample_size,
                    "observed_at": observed_at.isoformat(),
                    "method": self._required_text(item.get("method"), "evidence.method"),
                }
            )
        return sorted(normalized, key=lambda item: item["source_id"])

    def _evaluate(
        self,
        evidence: list[dict[str, Any]],
        now: datetime,
    ) -> tuple[dict[str, Any], str]:
        total_sample = sum(item["sample_size"] for item in evidence)
        evidence_quality = sum(
            item["quality"] * item["sample_size"] for item in evidence
        ) / total_sample
        sample_support = min(1.0, math.log1p(total_sample) / math.log1p(100))
        source_diversity = min(1.0, len({item["source_id"] for item in evidence}) / 3.0)

        recencies: list[float] = []
        support_signal = 0.0
        contradiction_signal = 0.0
        for item in evidence:
            observed_at = self._parse_timestamp(item["observed_at"])
            age_days = max(0.0, (now - observed_at).total_seconds() / 86400.0)
            recency = 2 ** (-age_days / self.RECENCY_HALF_LIFE_DAYS)
            recencies.append(recency)
            signal = item["quality"] * math.sqrt(item["sample_size"]) * recency
            if item["polarity"] == "supports":
                support_signal += signal
            else:
                contradiction_signal += signal

        recency_score = sum(recencies) / len(recencies)
        total_signal = support_signal + contradiction_signal
        agreement = support_signal / total_signal if total_signal else 0.0
        base = (
            0.30 * evidence_quality
            + 0.25 * sample_support
            + 0.20 * source_diversity
            + 0.25 * recency_score
        )
        score = max(0.0, min(1.0, base * agreement))
        components = {
            "evidence_quality": round(evidence_quality, 4),
            "sample_support": round(sample_support, 4),
            "source_diversity": round(source_diversity, 4),
            "recency": round(recency_score, 4),
            "agreement": round(agreement, 4),
        }
        confidence = {
            "score": round(score, 4),
            "method": "operational_confidence_v1",
            "threshold": self.ACTIVE_THRESHOLD,
            "components": components,
            "computed_at": now.isoformat(),
        }
        if recency_score < 0.25:
            status = "stale"
        elif agreement < 0.60:
            status = "contested"
        elif score >= self.ACTIVE_THRESHOLD:
            status = "active"
        else:
            status = "candidate"
        return confidence, status

    def _scope_is_visible(
        self,
        scope: dict[str, Any],
        access_context: dict[str, Any],
    ) -> bool:
        if not isinstance(access_context, dict):
            raise PatternValidationError("access_context deve ser um objeto.")
        level = scope["level"]
        if level == "collective":
            return True
        if level == "individual":
            return access_context.get("owner_id") == scope["owner_id"]
        segments = access_context.get("segments", {})
        if not isinstance(segments, dict):
            return False
        return all(segments.get(key) == value for key, value in scope["segment"].items())

    @staticmethod
    def _context_matches(
        pattern_context: dict[str, Any],
        requested_context: dict[str, Any],
    ) -> bool:
        return all(
            requested_context.get(key) == value
            for key, value in pattern_context.items()
        )

    @staticmethod
    def _merge_evidence(
        existing: list[dict[str, Any]],
        incoming: list[dict[str, Any]],
    ) -> tuple[list[dict[str, Any]], bool]:
        by_source = {item["source_id"]: deepcopy(item) for item in existing}
        changed = False
        for item in incoming:
            current = by_source.get(item["source_id"])
            if current is None or item["observed_at"] >= current["observed_at"]:
                if current != item:
                    by_source[item["source_id"]] = deepcopy(item)
                    changed = True
        return [by_source[source_id] for source_id in sorted(by_source)], changed

    @staticmethod
    def _scope_identity(scope: dict[str, Any]) -> dict[str, Any]:
        identity = {"level": scope["level"]}
        if scope["level"] == "individual":
            identity["owner_id"] = scope["owner_id"]
        elif scope["level"] == "segment":
            identity["segment"] = scope["segment"]
        return identity

    @staticmethod
    def _merge_scope(
        existing: dict[str, Any] | None,
        incoming: dict[str, Any],
    ) -> dict[str, Any]:
        merged = deepcopy(incoming)
        if existing and incoming["level"] != "individual":
            previous_count = existing["scope"]["aggregation"]["contributor_count"]
            merged["aggregation"]["contributor_count"] = max(
                previous_count,
                incoming["aggregation"]["contributor_count"],
            )
        return merged

    @classmethod
    def _contains_private_key(cls, value: Any) -> bool:
        if isinstance(value, dict):
            for key, item in value.items():
                if isinstance(key, str) and key.casefold() in cls._PRIVATE_KEYS:
                    return True
                if cls._contains_private_key(item):
                    return True
        elif isinstance(value, list):
            return any(cls._contains_private_key(item) for item in value)
        return False

    @staticmethod
    def _normalize_string_mapping(value: dict[Any, Any], field: str) -> dict[str, str]:
        normalized: dict[str, str] = {}
        for key, item in value.items():
            if not isinstance(key, str) or not key.strip():
                raise PatternValidationError(f"Chave invalida em {field}.")
            if not isinstance(item, str) or not item.strip():
                raise PatternValidationError(f"Valor invalido em {field}.")
            normalized[key.strip()] = item.strip()
        return dict(sorted(normalized.items()))

    @staticmethod
    def _required_text(value: Any, field: str) -> str:
        if not isinstance(value, str) or not value.strip():
            raise PatternValidationError(f"{field} deve ser texto nao vazio.")
        return value.strip()

    @staticmethod
    def _validate_keys(value: dict[Any, Any], allowed: set[str], field: str) -> None:
        unknown = sorted(str(key) for key in value if key not in allowed)
        if unknown:
            raise PatternValidationError(
                f"{field} contem campos nao suportados: {', '.join(unknown)}."
            )

    @staticmethod
    def _is_score(value: Any) -> bool:
        return (
            not isinstance(value, bool)
            and isinstance(value, (int, float))
            and 0.0 <= float(value) <= 1.0
        )

    @staticmethod
    def _parse_timestamp(value: Any) -> datetime:
        if not isinstance(value, str):
            raise PatternValidationError("Timestamp de evidencia invalido.")
        try:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError as error:
            raise PatternValidationError("Timestamp de evidencia invalido.") from error
        if parsed.tzinfo is None:
            raise PatternValidationError("Timestamp de evidencia deve incluir timezone.")
        return parsed.astimezone(UTC)

    def _now(self) -> datetime:
        now = self._clock()
        if now.tzinfo is None:
            raise RuntimeError("O relogio do NIC deve fornecer timezone.")
        return now.astimezone(UTC)

    @staticmethod
    def _public_pattern_summary(pattern: dict[str, Any]) -> dict[str, Any]:
        return {
            "pattern_id": pattern["pattern_id"],
            "scope_level": pattern["scope"]["level"],
            "status": pattern["status"],
            "confidence": pattern["confidence"]["score"],
        }
