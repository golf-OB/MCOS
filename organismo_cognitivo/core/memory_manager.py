from __future__ import annotations

from typing import Any

from .cognitive_model import (
    CognitiveContractError,
    UniversalCognitiveModel,
    validate_cognitive_envelope,
)
from .compactor import compact_episodes
from .storage import Storage


class MemoryManager:
    def __init__(self, storage: Storage, cognitive_core: UniversalCognitiveModel) -> None:
        self.storage = storage
        self.cognitive_core = cognitive_core

    def record_episode(self, episode: dict[str, Any]) -> dict[str, Any]:
        envelope = episode.get("cognitive_envelope")
        if not isinstance(envelope, dict):
            raise CognitiveContractError(
                "Memory admission denied: cognitive_envelope is required."
            )
        validate_cognitive_envelope(envelope, ready_for_storage=True)
        stimulus_envelope = episode.get("stimulus_cognitive_envelope")
        if isinstance(stimulus_envelope, dict):
            validate_cognitive_envelope(stimulus_envelope, ready_for_storage=True)
            if any(
                stage.get("status") != "completed"
                for stage in stimulus_envelope["pipeline"]
            ):
                raise CognitiveContractError(
                    "Memory admission denied: nested stimulus pipeline is incomplete."
                )
        stored_envelope = self.cognitive_core.advance(envelope, "storage")
        episode["cognitive_envelope"] = stored_envelope
        self.storage.append_episode(episode)
        return stored_envelope

    def complete_learning_cycle(
        self,
        episode_id: str,
        envelope: dict[str, Any],
    ) -> dict[str, Any]:
        learned_envelope = self.cognitive_core.advance(envelope, "learning")
        completed_envelope = self.cognitive_core.advance(learned_envelope, "feedback")
        self.storage.update_episode_cognitive_envelope(episode_id, completed_envelope)
        return completed_envelope

    def compact(self) -> dict[str, Any] | None:
        episodes = self._load_mediated_episodes()
        if not episodes:
            return None
        compaction = compact_episodes(episodes)
        self.storage.append_compaction(compaction)
        return compaction

    def _load_mediated_episodes(self) -> list[dict[str, Any]]:
        episodes = self.storage.load_episodes()
        migrated = False
        for episode in episodes:
            if isinstance(episode.get("cognitive_envelope"), dict):
                envelope = episode["cognitive_envelope"]
                validate_cognitive_envelope(envelope, ready_for_storage=True)
                statuses = {
                    stage["stage"]: stage["status"]
                    for stage in envelope["pipeline"]
                }
                for stage in ("storage", "learning", "feedback"):
                    if statuses[stage] != "completed":
                        envelope = self.cognitive_core.advance(envelope, stage)
                        statuses[stage] = "completed"
                        migrated = True
                episode["cognitive_envelope"] = envelope
                continue

            envelope = self.cognitive_core.analyze(
                {
                    "prompt": episode.get("prompt"),
                    "response": episode.get("response"),
                },
                origin="legacy_adapter:episodic_memory",
                kind="legacy_episode",
                confidence=episode.get("confidence"),
                timestamp=episode.get("timestamp"),
                context={
                    "purpose": "Preserve a legacy episode without fabricating absent context.",
                    "actors": ["legacy_runtime"],
                    "process": "Legacy Cognitive Adapter on first cognitive use.",
                    "memory_refs": [str(episode.get("input_event_id", ""))],
                    "alternatives": ["retain original", "archive", "request reclassification"],
                },
            )
            for stage in ("storage", "learning", "feedback"):
                envelope = self.cognitive_core.advance(envelope, stage)
            episode["cognitive_envelope"] = envelope
            migrated = True

        if migrated:
            self.storage.save_episodes(episodes)
        return episodes
