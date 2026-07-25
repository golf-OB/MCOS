from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any
from uuid import uuid4

from .collective_intelligence import CollectiveIntelligence
from .cognitive_model import UniversalCognitiveModel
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
        self.cognitive_core = UniversalCognitiveModel()
        self.nervous_system = NervousSystem(self.cognitive_core)
        self.memory = MemoryManager(self.storage, self.cognitive_core)
        self.collective_intelligence = CollectiveIntelligence(
            self.storage,
            self.nervous_system,
        )
        self.soul_path = soul_path
        self.environment_path = environment_path
        self.lobe = lobe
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
            if not self.storage.checkpoint_matches_patterns(checkpoint):
                raise ValueError("Checkpoint nao corresponde aos padroes coletivos atuais.")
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

        cognitive_envelope = self.cognitive_core.analyze(
            prompt,
            origin="interface.cli",
            kind="stimulus",
            context={
                "environment": str(self.environment_path),
                "actors": ["user", "linguistic_lobe"],
                "purpose": "Interpret the stimulus and produce a safe, useful response.",
                "process": "Universal cognitive analysis before linguistic generation.",
                "resources": [type(self.lobe).__name__, "memory", "nervous_system"],
                "obstacles": ["unknown context", "model uncertainty"],
                "consequences": ["response", "possible memory", "possible investigation"],
            },
        )
        stimulus = self.nervous_system.publish(
            "stimulus.detected",
            "interface.cli",
            {"content": prompt},
            cognitive_envelope=cognitive_envelope,
        )
        result = self.lobe.respond(prompt, cognitive_context=cognitive_envelope)
        response_envelope = self.cognitive_core.analyze(
            result.response,
            origin=f"lobe.{type(self.lobe).__name__}",
            kind="response",
            confidence=result.confidence,
            evidence_refs=[stimulus["event_id"]],
            context={
                "purpose": "Respond to the mediated stimulus without hiding uncertainty.",
                "cause": {"stimulus_event_id": stimulus["event_id"]},
                "actors": ["linguistic_lobe", "user"],
                "process": "Linguistic generation from a validated Cognitive Envelope.",
                "resources": [type(self.lobe).__name__, cognitive_envelope["envelope_id"]],
                "space": "interface.cli",
                "obstacles": [result.knowledge_gap] if result.knowledge_gap else [],
                "consequences": ["response presented", "episode considered for memory"],
                "probability": result.confidence,
                "priority": cognitive_envelope["metacognition"]["priority_score"],
                "alternatives": cognitive_envelope["metacognition"]["alternatives_considered"],
                "memory_refs": [stimulus["event_id"]],
                "correlation_id": stimulus["context_correlation_id"],
            },
        )
        persisted_stimulus_envelope = cognitive_envelope
        for stage in ("storage", "learning", "feedback"):
            persisted_stimulus_envelope = self.cognitive_core.advance(
                persisted_stimulus_envelope,
                stage,
            )
        task = self._create_investigation(result, stimulus["event_id"])
        episode = self._create_episode(
            prompt,
            stimulus["event_id"],
            result,
            task,
            response_envelope,
            persisted_stimulus_envelope,
        )
        stored_envelope = self.memory.record_episode(episode)
        completed_envelope = self.memory.complete_learning_cycle(
            episode["episode_id"],
            stored_envelope,
        )
        self.memory.compact()
        self.create_checkpoint()
        self.nervous_system.publish(
            "action.completed",
            "interface.cli",
            {"response": result.response},
            cognitive_envelope=completed_envelope,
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
                "collective_intelligence_integrity_hash": self.storage.patterns_hash(),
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

    def register_pattern(self, candidate: dict[str, Any]) -> dict[str, Any]:
        self._require_session_id()
        pattern = self.collective_intelligence.register_pattern(candidate)
        self.create_checkpoint()
        return pattern

    def recommend_patterns(
        self,
        context: dict[str, Any],
        access_context: dict[str, Any],
        *,
        minimum_confidence: float = CollectiveIntelligence.ACTIVE_THRESHOLD,
    ) -> list[dict[str, Any]]:
        self._require_session_id()
        return self.collective_intelligence.recommend(
            context,
            access_context,
            minimum_confidence=minimum_confidence,
        )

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
        cognitive_envelope: dict[str, Any],
        stimulus_cognitive_envelope: dict[str, Any],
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
            "cognitive_envelope": cognitive_envelope,
            "stimulus_cognitive_envelope": stimulus_cognitive_envelope,
        }

    def _require_session_id(self) -> str:
        if not self.session_id:
            raise RuntimeError("Sessao cognitiva indisponivel.")
        return self.session_id
