from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any
from uuid import uuid4

from .contracts import SCHEMA_VERSION, add_integrity_hash, utc_now
from .identity import environment_hash, file_hash, validate_soul_hash
from .memory_manager import MemoryManager
from .nervous_system import NervousSystem
from .storage import Storage
from ..lobes.base_lobe import LobeResult, LinguisticLobe


@dataclass(frozen=True)
class Awakening:
    session_id: str
    pending_tasks: list[dict[str, Any]]
    resumed: bool
    environment_changed: bool


class VitalPulse:
    """Runtime sincrono que prova continuidade, memoria e auto-observacao."""

    def __init__(
        self,
        storage_root: Path,
        soul_path: Path,
        environment_path: Path,
        lobe: LinguisticLobe,
    ) -> None:
        self.storage = Storage(storage_root)
        self.memory = MemoryManager(self.storage)
        self.soul_path = soul_path
        self.environment_path = environment_path
        self.lobe = lobe
        self.nervous_system = NervousSystem()
        self.session_id: str | None = None
        self.pending_tasks: list[dict[str, Any]] = []
        self.environment_changed = False

    def awaken(self) -> Awakening:
        self.storage.initialize()
        current_environment_hash = environment_hash(self.environment_path)
        checkpoint = self.storage.load_checkpoint()

        if checkpoint is None:
            self.session_id = str(uuid4())
            self.pending_tasks = []
            self.environment_changed = False
            resumed = False
        else:
            validate_soul_hash(self.soul_path, checkpoint["soul_integrity_hash"])
            if not self.storage.checkpoint_matches_episodes(checkpoint):
                raise ValueError("Checkpoint nao corresponde a memoria episodica atual.")
            self.session_id = checkpoint["active_session_id"]
            self.pending_tasks = checkpoint["pending_tasks"]
            self.environment_changed = checkpoint["environment_hash"] != current_environment_hash
            resumed = True

        self.nervous_system.publish(
            "organism.awakened",
            "core.vital_pulse",
            {"resumed": resumed, "environment_changed": self.environment_changed},
        )
        return Awakening(
            session_id=self.session_id,
            pending_tasks=list(self.pending_tasks),
            resumed=resumed,
            environment_changed=self.environment_changed,
        )

    def process_prompt(self, prompt: str) -> LobeResult:
        if not self.session_id:
            raise RuntimeError("O Pulso Vital precisa despertar antes de processar entradas.")
        if not prompt.strip():
            raise ValueError("O prompt nao pode estar vazio.")

        stimulus = self.nervous_system.publish(
            "stimulus.detected",
            "interface.cli",
            {"content": prompt},
        )
        result = self.lobe.respond(prompt)
        task = self._create_investigation(result, stimulus["event_id"])
        episode = self._create_episode(prompt, stimulus["event_id"], result, task)
        self.memory.record_episode(episode)
        self.memory.compact()
        self.create_checkpoint()
        self.nervous_system.publish(
            "action.completed",
            "interface.cli",
            {"response": result.response},
            confidence=result.confidence,
            correlation_id=stimulus["context_correlation_id"],
        )
        return result

    def create_checkpoint(self) -> dict[str, Any]:
        episodes = self.storage.load_episodes()
        checkpoint = add_integrity_hash(
            {
                "schema_version": SCHEMA_VERSION,
                "last_checkpoint_timestamp": utc_now(),
                "active_session_id": self._require_session_id(),
                "memory_cursor": episodes[-1]["input_event_id"] if episodes else None,
                "episodes_integrity_hash": self.storage.episodes_hash(),
                "soul_integrity_hash": file_hash(self.soul_path),
                "pending_tasks": self.pending_tasks,
                "environment_hash": environment_hash(self.environment_path),
            }
        )
        self.storage.save_checkpoint(checkpoint)
        self.nervous_system.publish(
            "continuity.checkpoint_created",
            "core.vital_pulse",
            {"checkpoint_timestamp": checkpoint["last_checkpoint_timestamp"]},
        )
        return checkpoint

    def shutdown(self) -> dict[str, Any]:
        checkpoint = self.create_checkpoint()
        self.nervous_system.publish("organism.shutdown", "core.vital_pulse", {})
        return checkpoint

    def greeting(self, awakening: Awakening) -> str:
        if not awakening.resumed:
            return "Despertar concluido. Nao ha memoria operacional anterior."
        if awakening.pending_tasks:
            return "Retomando atividade. Existe uma investigacao de conhecimento pendente no meu historico."
        return "Retomando atividade. Nenhuma pendencia cognitiva esta aberta."

    def _create_investigation(
        self,
        result: LobeResult,
        input_event_id: str,
    ) -> dict[str, Any] | None:
        if not result.knowledge_gap:
            return None
        task = {
            "task_id": str(uuid4()),
            "description": f"Investigar: {result.knowledge_gap}",
            "priority_score": 0.7,
            "source_event_id": input_event_id,
        }
        self.pending_tasks.append(task)
        self.nervous_system.publish(
            "knowledge.gap_detected",
            "lobe.mock_linguistic",
            {"task_id": task["task_id"], "description": task["description"]},
            confidence=0.0,
        )
        return task

    def _create_episode(
        self,
        prompt: str,
        input_event_id: str,
        result: LobeResult,
        task: dict[str, Any] | None,
    ) -> dict[str, Any]:
        return {
            "episode_id": str(uuid4()),
            "session_id": self._require_session_id(),
            "timestamp": utc_now(),
            "input_event_id": input_event_id,
            "prompt": prompt,
            "response": result.response,
            "confidence": result.confidence,
            "knowledge_gap": result.knowledge_gap,
            "knowledge_gap_id": task["task_id"] if task else None,
            "has_pending_investigation": task is not None,
            "tokens_consumed": 0,
        }

    def _require_session_id(self) -> str:
        if not self.session_id:
            raise RuntimeError("Sessao cognitiva indisponivel.")
        return self.session_id
