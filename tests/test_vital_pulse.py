from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from organismo_cognitivo.core.contracts import IntegrityError
from organismo_cognitivo.core.vital_pulse import VitalPulse
from organismo_cognitivo.lobes.mock_linguistic_lobe import MockLinguisticLobe

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
SOUL_PATH = REPOSITORY_ROOT / "SOUL.md"


class VitalPulseTests(unittest.TestCase):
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

    def test_unknown_prompt_survives_restart(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            first_pulse = self.build_pulse(root)

            first_awakening = first_pulse.awaken()
            result = first_pulse.process_prompt("O que e o protocolo X-17?")

            self.assertFalse(first_awakening.resumed)
            self.assertEqual(result.confidence, 0.0)
            self.assertTrue(result.knowledge_gap)

            compacted = first_pulse.storage.load_compactions()
            self.assertEqual(len(compacted), 1)
            self.assertIn("context_representation", compacted[0])
            self.assertEqual(len(compacted[0]["pending_knowledge_gaps"]), 1)

            second_pulse = self.build_pulse(root)
            second_awakening = second_pulse.awaken()

            self.assertTrue(second_awakening.resumed)
            self.assertEqual(len(second_awakening.pending_tasks), 1)
            self.assertIn("pendente", second_pulse.greeting(second_awakening))

    def test_orphaned_temp_does_not_replace_valid_checkpoint(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            first_pulse = self.build_pulse(root)
            first_pulse.awaken()
            first_pulse.process_prompt("Termo desconhecido")

            stale_temp = first_pulse.storage.write_stale_temp_for_test()
            self.assertTrue(stale_temp.exists())

            second_pulse = self.build_pulse(root)
            awakening = second_pulse.awaken()

            self.assertTrue(awakening.resumed)
            self.assertFalse(stale_temp.exists())
            self.assertEqual(len(awakening.pending_tasks), 1)

    def test_tampered_checkpoint_blocks_awakening(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            pulse = self.build_pulse(root)
            pulse.awaken()
            pulse.process_prompt("Termo desconhecido")

            checkpoint_path = pulse.storage.checkpoint_path
            checkpoint = json.loads(checkpoint_path.read_text(encoding="utf-8"))
            checkpoint["pending_tasks"] = []
            checkpoint_path.write_text(json.dumps(checkpoint), encoding="utf-8")

            with self.assertRaises(IntegrityError):
                self.build_pulse(root).awaken()
