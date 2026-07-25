from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path
from typing import Any, Mapping

from organismo_cognitivo.core.cognitive_model import (
    CognitiveContractError,
    PIPELINE_STAGES,
    REQUIRED_DIMENSIONS,
    UniversalCognitiveModel,
    validate_cognitive_envelope,
)
from organismo_cognitivo.core.memory_manager import MemoryManager
from organismo_cognitivo.core.storage import Storage
from organismo_cognitivo.core.vital_pulse import VitalPulse
from organismo_cognitivo.lobes.base_lobe import LobeResult

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
SOUL_PATH = REPOSITORY_ROOT / "SOUL.md"


class CapturingLobe:
    def __init__(self) -> None:
        self.cognitive_context: Mapping[str, Any] | None = None

    def respond(
        self,
        prompt: str,
        cognitive_context: Mapping[str, Any] | None = None,
    ) -> LobeResult:
        self.cognitive_context = cognitive_context
        return LobeResult("Resposta mediada.", 0.8)


class UniversalCognitiveModelTests(unittest.TestCase):
    def test_every_engine_runs_and_unknowns_are_explicit(self) -> None:
        envelope = UniversalCognitiveModel().analyze(
            "Sinal sem contexto suficiente",
            origin="test.sensor",
            kind="stimulus",
        )

        self.assertEqual(set(envelope["dimensions"]), set(REQUIRED_DIMENSIONS))
        self.assertEqual(len(envelope["dimensions"]), 16)
        self.assertEqual(envelope["dimensions"]["purpose"]["status"], "unknown")
        self.assertIsNone(envelope["dimensions"]["purpose"]["value"])
        self.assertIn("purpose", envelope["metacognition"]["missing_dimensions"])
        self.assertIn("unknown:purpose", envelope["indexes"])
        self.assertEqual(
            [stage["stage"] for stage in envelope["pipeline"]],
            list(PIPELINE_STAGES),
        )
        validate_cognitive_envelope(envelope, ready_for_storage=True)

    def test_memory_gate_rejects_unmediated_information(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            storage = Storage(Path(temporary_directory))
            storage.initialize()
            manager = MemoryManager(storage, UniversalCognitiveModel())

            with self.assertRaisesRegex(CognitiveContractError, "admission denied"):
                manager.record_episode({"episode_id": "unmediated"})

    def test_memory_lifecycle_completes_in_order(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            storage = Storage(Path(temporary_directory))
            storage.initialize()
            core = UniversalCognitiveModel()
            manager = MemoryManager(storage, core)
            envelope = core.analyze(
                "Experiencia",
                origin="test.sensor",
                context={"purpose": "Provar o ciclo"},
            )
            episode = {
                "episode_id": "episode-1",
                "input_event_id": "event-1",
                "timestamp": envelope["created_at"],
                "knowledge_gap": None,
                "knowledge_gap_id": None,
                "cognitive_envelope": envelope,
            }

            stored = manager.record_episode(episode)
            completed = manager.complete_learning_cycle("episode-1", stored)
            statuses = {
                item["stage"]: item["status"] for item in completed["pipeline"]
            }

            self.assertTrue(all(status == "completed" for status in statuses.values()))
            persisted = storage.load_episodes()[0]["cognitive_envelope"]
            self.assertEqual(persisted["pipeline"][-1]["stage"], "feedback")
            self.assertEqual(persisted["pipeline"][-1]["status"], "completed")

    def test_legacy_episode_is_mediated_on_first_cognitive_use(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            storage = Storage(Path(temporary_directory))
            storage.initialize()
            storage.append_episode(
                {
                    "episode_id": "legacy-1",
                    "input_event_id": "legacy-event",
                    "timestamp": "2026-07-17T12:00:00+00:00",
                    "prompt": "Registro anterior ao modelo",
                    "response": "Resposta legada",
                    "confidence": 0.4,
                    "knowledge_gap": None,
                    "knowledge_gap_id": None,
                }
            )
            manager = MemoryManager(storage, UniversalCognitiveModel())

            manager.compact()

            migrated = storage.load_episodes()[0]["cognitive_envelope"]
            self.assertEqual(migrated["classification"]["kind"], "legacy_episode")
            self.assertEqual(migrated["origin"], "legacy_adapter:episodic_memory")
            self.assertEqual(migrated["dimensions"]["causality"]["status"], "unknown")
            self.assertEqual(migrated["pipeline"][-1]["status"], "completed")

    def test_lobe_receives_envelope_before_response_and_memory_preserves_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            environment_path = root / "env.json"
            environment_path.write_text(
                json.dumps({"environment_id": "test", "capabilities": ["cli"]}),
                encoding="utf-8",
            )
            lobe = CapturingLobe()
            pulse = VitalPulse(root / "storage", SOUL_PATH, environment_path, lobe)

            pulse.awaken()
            pulse.process_prompt("Planeje uma verificacao segura.")

            self.assertIsNotNone(lobe.cognitive_context)
            self.assertEqual(
                set(lobe.cognitive_context["dimensions"]),
                set(REQUIRED_DIMENSIONS),
            )
            persisted = pulse.storage.load_episodes()[0]
            self.assertEqual(
                persisted["cognitive_envelope"]["classification"]["kind"],
                "response",
            )
            self.assertEqual(
                persisted["stimulus_cognitive_envelope"]["classification"]["kind"],
                "stimulus",
            )
            self.assertEqual(
                persisted["cognitive_envelope"]["pipeline"][-1]["status"],
                "completed",
            )
            self.assertIn("cognitive_dimensions", pulse.storage.load_compactions()[0])


if __name__ == "__main__":
    unittest.main()
