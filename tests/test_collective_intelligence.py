from __future__ import annotations

import json
import re
import tempfile
import unittest
from datetime import UTC, datetime, timedelta
from hashlib import sha256
from pathlib import Path

from organismo_cognitivo.core.collective_intelligence import (
    CollectiveIntelligence,
    PatternValidationError,
)
from organismo_cognitivo.core.contracts import add_integrity_hash
from organismo_cognitivo.core.nervous_system import NervousSystem
from organismo_cognitivo.core.storage import Storage
from organismo_cognitivo.core.vital_pulse import VitalPulse
from organismo_cognitivo.lobes.mock_linguistic_lobe import MockLinguisticLobe

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
SOUL_PATH = REPOSITORY_ROOT / "SOUL.md"
SCHEMA_PATH = REPOSITORY_ROOT / "schemas" / "collective_pattern.json"
FIXED_NOW = datetime(2026, 7, 20, 12, 0, tzinfo=UTC)


def evidence(
    source_id: str,
    *,
    observed_at: datetime = FIXED_NOW,
    polarity: str = "supports",
    quality: float = 0.9,
    sample_size: int = 100,
) -> dict[str, object]:
    return {
        "source_id": f"ref:{sha256(source_id.encode('utf-8')).hexdigest()}",
        "polarity": polarity,
        "quality": quality,
        "sample_size": sample_size,
        "observed_at": observed_at.isoformat(),
        "method": "controlled_experiment",
    }


def candidate(
    scope: dict[str, object],
    *,
    items: list[dict[str, object]] | None = None,
) -> dict[str, object]:
    return {
        "statement": "CTA direto melhora conversao",
        "metric": "conversion_rate",
        "scope": scope,
        "context": {"asset": "landing_page", "channel": "paid_search"},
        "effect": {
            "direction": "positive",
            "magnitude": 0.087,
            "unit": "relative_change",
        },
        "evidence": items
        or [evidence("exp-1"), evidence("exp-2"), evidence("exp-3")],
    }


class CollectiveIntelligenceTests(unittest.TestCase):
    def build_nucleus(self, root: Path) -> tuple[CollectiveIntelligence, NervousSystem]:
        storage = Storage(root)
        storage.initialize()
        nervous_system = NervousSystem()
        nucleus = CollectiveIntelligence(
            storage,
            nervous_system,
            clock=lambda: FIXED_NOW,
        )
        return nucleus, nervous_system

    def build_pulse(self, root: Path) -> VitalPulse:
        environment_path = root / "env.json"
        environment_path.write_text(
            json.dumps({"environment_id": "test", "capabilities": ["cli"]}),
            encoding="utf-8",
        )
        return VitalPulse(
            root / "storage",
            SOUL_PATH,
            environment_path,
            MockLinguisticLobe(),
        )

    def test_individual_pattern_is_not_visible_to_another_owner(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, nervous_system = self.build_nucleus(Path(temporary_directory))
            pattern = nucleus.register_pattern(
                candidate({"level": "individual", "owner_id": "tenant-a"})
            )

            visible = nucleus.recommend(
                {"asset": "landing_page", "channel": "paid_search"},
                {"owner_id": "tenant-a"},
            )
            hidden = nucleus.recommend(
                {"asset": "landing_page", "channel": "paid_search"},
                {"owner_id": "tenant-b"},
            )

            self.assertEqual(pattern["status"], "active")
            self.assertEqual(
                [item["pattern_id"] for item in visible],
                [pattern["pattern_id"]],
            )
            self.assertEqual(hidden, [])
            public_event = nervous_system.events[0]
            self.assertNotIn("tenant-a", json.dumps(public_event))
            self.assertNotIn("tenant-a", json.dumps(nervous_system.events))

    def test_segment_pattern_requires_matching_segment(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            pattern = nucleus.register_pattern(
                candidate(
                    {
                        "level": "segment",
                        "segment": {"industry": "restaurant"},
                        "aggregation": {"anonymized": True, "contributor_count": 6},
                    }
                )
            )

            matching = nucleus.recommend(
                {"asset": "landing_page", "channel": "paid_search"},
                {"segments": {"industry": "restaurant"}},
            )
            different = nucleus.recommend(
                {"asset": "landing_page", "channel": "paid_search"},
                {"segments": {"industry": "retail"}},
            )

            self.assertEqual(
                [item["pattern_id"] for item in matching],
                [pattern["pattern_id"]],
            )
            self.assertEqual(different, [])

    def test_collective_pattern_rejects_identifiable_data(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            unsafe = candidate(
                {
                    "level": "collective",
                    "aggregation": {"anonymized": True, "contributor_count": 8},
                    "owner_id": "tenant-a",
                }
            )

            with self.assertRaises(PatternValidationError):
                nucleus.register_pattern(unsafe)
            self.assertEqual(
                nucleus.nervous_system.events[-1]["type"],
                "collective_intelligence.pattern_rejected",
            )
            self.assertNotIn("tenant-a", json.dumps(nucleus.nervous_system.events[-1]))

    def test_aggregated_scope_requires_minimum_cohort(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))

            with self.assertRaises(PatternValidationError):
                nucleus.register_pattern(
                    candidate(
                        {
                            "level": "segment",
                            "segment": {"industry": "restaurant"},
                            "aggregation": {
                                "anonymized": True,
                                "contributor_count": 2,
                            },
                        }
                    )
                )

    def test_evidence_source_requires_opaque_reference(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            unsafe_evidence = evidence("source")
            unsafe_evidence["source_id"] = "tenant-a"

            with self.assertRaises(PatternValidationError):
                nucleus.register_pattern(
                    candidate(
                        {"level": "individual", "owner_id": "tenant-a"},
                        items=[unsafe_evidence],
                    )
                )

    def test_contradiction_updates_same_pattern_and_reduces_confidence(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            scope = {
                "level": "collective",
                "aggregation": {"anonymized": True, "contributor_count": 12},
            }
            initial = nucleus.register_pattern(candidate(scope))
            revised = nucleus.register_pattern(
                candidate(
                    scope,
                    items=[
                        evidence(
                            "exp-4",
                            polarity="contradicts",
                            quality=1.0,
                            sample_size=900,
                        )
                    ],
                )
            )

            self.assertEqual(initial["pattern_id"], revised["pattern_id"])
            self.assertLess(revised["confidence"]["score"], initial["confidence"]["score"])
            self.assertEqual(revised["status"], "contested")
            self.assertEqual(len(revised["evidence"]), 4)

    def test_aggregation_growth_updates_the_same_pattern(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            initial = nucleus.register_pattern(
                candidate(
                    {
                        "level": "collective",
                        "aggregation": {"anonymized": True, "contributor_count": 3},
                    }
                )
            )
            expanded = nucleus.register_pattern(
                candidate(
                    {
                        "level": "collective",
                        "aggregation": {"anonymized": True, "contributor_count": 15},
                    },
                    items=[evidence("exp-4")],
                )
            )

            self.assertEqual(initial["pattern_id"], expanded["pattern_id"])
            self.assertEqual(expanded["scope"]["aggregation"]["contributor_count"], 15)

    def test_older_evidence_cannot_overwrite_a_newer_effect(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            scope = {
                "level": "collective",
                "aggregation": {"anonymized": True, "contributor_count": 4},
            }
            initial = nucleus.register_pattern(candidate(scope))
            stale_candidate = candidate(
                scope,
                items=[
                    evidence(
                        "exp-1",
                        observed_at=FIXED_NOW - timedelta(days=10),
                    )
                ],
            )
            stale_candidate["effect"] = {
                "direction": "positive",
                "magnitude": 9.99,
                "unit": "relative_change",
            }

            revised = nucleus.register_pattern(stale_candidate)

            self.assertEqual(revised["effect"], initial["effect"])

    def test_old_pattern_becomes_stale_at_query_time(self) -> None:
        old_observation = FIXED_NOW - timedelta(days=1000)
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            pattern = nucleus.register_pattern(
                candidate(
                    {
                        "level": "collective",
                        "aggregation": {"anonymized": True, "contributor_count": 9},
                    },
                    items=[
                        evidence("old-1", observed_at=old_observation),
                        evidence("old-2", observed_at=old_observation),
                        evidence("old-3", observed_at=old_observation),
                    ],
                )
            )

            recommendations = nucleus.recommend(
                {"asset": "landing_page", "channel": "paid_search"},
                {},
            )

            self.assertEqual(pattern["status"], "stale")
            self.assertEqual(recommendations, [])

    def test_pattern_matches_the_versioned_json_contract(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            nucleus, _ = self.build_nucleus(Path(temporary_directory))
            pattern = nucleus.register_pattern(
                candidate(
                    {
                        "level": "collective",
                        "aggregation": {"anonymized": True, "contributor_count": 7},
                    }
                )
            )
            schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))

            self.assertEqual(set(pattern), set(schema["required"]))
            self.assertIn(pattern["status"], schema["properties"]["status"]["enum"])
            self.assertEqual(pattern["schema_version"], "0.1")
            self.assertIsNotNone(
                re.fullmatch(
                    schema["properties"]["pattern_id"]["pattern"],
                    pattern["pattern_id"],
                )
            )
            source_id_pattern = schema["properties"]["evidence"]["items"]
            source_id_pattern = source_id_pattern["properties"]["source_id"]["pattern"]
            self.assertIsNotNone(
                re.fullmatch(
                    source_id_pattern,
                    pattern["evidence"][0]["source_id"],
                )
            )

    def test_checkpoint_detects_tampered_collective_patterns(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            pulse = self.build_pulse(root)
            pulse.awaken()
            current_time = datetime.now(UTC)
            pulse.register_pattern(
                candidate(
                    {
                        "level": "collective",
                        "aggregation": {"anonymized": True, "contributor_count": 6},
                    },
                    items=[
                        evidence("live-1", observed_at=current_time),
                        evidence("live-2", observed_at=current_time),
                        evidence("live-3", observed_at=current_time),
                    ],
                )
            )
            envelope = json.loads(pulse.storage.patterns_path.read_text(encoding="utf-8"))
            envelope["patterns"][0]["statement"] = "conteudo adulterado"
            pulse.storage.patterns_path.write_text(json.dumps(envelope), encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "padroes coletivos"):
                self.build_pulse(root).awaken()

    def test_collective_pattern_survives_restart(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            first_pulse = self.build_pulse(root)
            first_pulse.awaken()
            current_time = datetime.now(UTC)
            pattern = first_pulse.register_pattern(
                candidate(
                    {
                        "level": "collective",
                        "aggregation": {"anonymized": True, "contributor_count": 6},
                    },
                    items=[
                        evidence("restart-1", observed_at=current_time),
                        evidence("restart-2", observed_at=current_time),
                        evidence("restart-3", observed_at=current_time),
                    ],
                )
            )

            second_pulse = self.build_pulse(root)
            awakening = second_pulse.awaken()
            recommendations = second_pulse.recommend_patterns(
                {"asset": "landing_page", "channel": "paid_search"},
                {},
            )

            self.assertTrue(awakening.resumed)
            self.assertEqual(
                [item["pattern_id"] for item in recommendations],
                [pattern["pattern_id"]],
            )

    def test_old_checkpoint_migrates_only_with_empty_pattern_store(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            first_pulse = self.build_pulse(root)
            first_pulse.awaken()
            checkpoint = first_pulse.create_checkpoint()
            legacy_payload = {
                key: value
                for key, value in checkpoint.items()
                if key
                not in {
                    "collective_intelligence_integrity_hash",
                    "integrity_hash",
                }
            }
            first_pulse.storage.write_json(
                first_pulse.storage.checkpoint_path,
                add_integrity_hash(legacy_payload),
            )

            awakening = self.build_pulse(root).awaken()

            self.assertTrue(awakening.resumed)


if __name__ == "__main__":
    unittest.main()
