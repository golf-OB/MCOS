from __future__ import annotations

import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile
from typing import Any

from .contracts import IntegrityError, SCHEMA_VERSION, document_hash, verify_integrity_hash


class Storage:
    """Persistencia JSON versionada e escrita atomica para o MVP."""

    def __init__(self, root: Path) -> None:
        self.root = root
        self.episodes_path = root / "memory_episodic.json"
        self.compactions_path = root / "memory_compacted.json"
        self.patterns_path = root / "collective_patterns.json"
        self.checkpoint_path = root / "checkpoint.json"

    def initialize(self) -> None:
        self.root.mkdir(parents=True, exist_ok=True)
        self.cleanup_orphaned_temps()
        if not self.episodes_path.exists():
            self.write_json(self.episodes_path, {"schema_version": SCHEMA_VERSION, "episodes": []})
        if not self.compactions_path.exists():
            self.write_json(
                self.compactions_path,
                {"schema_version": SCHEMA_VERSION, "compacted_contexts": []},
            )
        if not self.patterns_path.exists():
            self.write_json(
                self.patterns_path,
                {"schema_version": SCHEMA_VERSION, "patterns": []},
            )

    def cleanup_orphaned_temps(self) -> None:
        for temp_path in self.root.glob("*.tmp"):
            temp_path.unlink(missing_ok=True)

    def read_json(self, path: Path) -> dict[str, Any]:
        try:
            with path.open("r", encoding="utf-8") as source:
                data = json.load(source)
        except json.JSONDecodeError as error:
            raise IntegrityError(f"JSON corrompido: {path.name}") from error

        if not isinstance(data, dict):
            raise IntegrityError(f"Envelope invalido: {path.name}")
        if data.get("schema_version") != SCHEMA_VERSION:
            raise IntegrityError(f"Schema nao suportado em {path.name}")
        return data

    def write_json(self, path: Path, data: dict[str, Any]) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        serialized = json.dumps(data, ensure_ascii=True, indent=2, sort_keys=True)
        with NamedTemporaryFile(
            "w",
            encoding="utf-8",
            dir=path.parent,
            prefix=f".{path.name}.",
            suffix=".tmp",
            delete=False,
        ) as temporary:
            temporary.write(serialized)
            temporary.flush()
            os.fsync(temporary.fileno())
            temporary_path = Path(temporary.name)

        try:
            os.replace(temporary_path, path)
        except OSError:
            temporary_path.unlink(missing_ok=True)
            raise

    def load_episodes(self) -> list[dict[str, Any]]:
        data = self.read_json(self.episodes_path)
        episodes = data.get("episodes")
        if not isinstance(episodes, list):
            raise IntegrityError("Envelope episodico invalido.")
        return episodes

    def append_episode(self, episode: dict[str, Any]) -> list[dict[str, Any]]:
        episodes = self.load_episodes()
        episodes.append(episode)
        self.save_episodes(episodes)
        return episodes

    def save_episodes(self, episodes: list[dict[str, Any]]) -> None:
        self.write_json(
            self.episodes_path,
            {"schema_version": SCHEMA_VERSION, "episodes": episodes},
        )

    def update_episode_cognitive_envelope(
        self,
        episode_id: str,
        cognitive_envelope: dict[str, Any],
    ) -> None:
        episodes = self.load_episodes()
        for episode in episodes:
            if episode.get("episode_id") == episode_id:
                episode["cognitive_envelope"] = cognitive_envelope
                break
        else:
            raise IntegrityError(f"Episodio ausente para realimentacao: {episode_id}")
        self.save_episodes(episodes)

    def load_compactions(self) -> list[dict[str, Any]]:
        data = self.read_json(self.compactions_path)
        compacted_contexts = data.get("compacted_contexts")
        if not isinstance(compacted_contexts, list):
            raise IntegrityError("Envelope de compactacao invalido.")
        return compacted_contexts

    def append_compaction(self, compaction: dict[str, Any]) -> None:
        contexts = self.load_compactions()
        if any(item.get("source_data_hash") == compaction["source_data_hash"] for item in contexts):
            return
        contexts.append(compaction)
        self.write_json(
            self.compactions_path,
            {"schema_version": SCHEMA_VERSION, "compacted_contexts": contexts},
        )

    def load_patterns(self) -> list[dict[str, Any]]:
        data = self.read_json(self.patterns_path)
        patterns = data.get("patterns")
        if not isinstance(patterns, list):
            raise IntegrityError("Envelope de inteligencia coletiva invalido.")
        if not all(isinstance(pattern, dict) for pattern in patterns):
            raise IntegrityError("Registro de inteligencia coletiva invalido.")
        return patterns

    def find_pattern(self, pattern_key: str) -> dict[str, Any] | None:
        return next(
            (
                pattern
                for pattern in self.load_patterns()
                if pattern.get("pattern_key") == pattern_key
            ),
            None,
        )

    def upsert_pattern(self, pattern: dict[str, Any]) -> None:
        patterns = self.load_patterns()
        pattern_key = pattern.get("pattern_key")
        pattern_id = pattern.get("pattern_id")
        for index, existing in enumerate(patterns):
            if existing.get("pattern_key") == pattern_key:
                if existing.get("pattern_id") != pattern_id:
                    raise IntegrityError("Chave de padrao aponta para identidade divergente.")
                patterns[index] = pattern
                break
            if existing.get("pattern_id") == pattern_id:
                raise IntegrityError("Identidade de padrao duplicada.")
        else:
            patterns.append(pattern)
        self.write_json(
            self.patterns_path,
            {"schema_version": SCHEMA_VERSION, "patterns": patterns},
        )

    def load_checkpoint(self) -> dict[str, Any] | None:
        if not self.checkpoint_path.exists():
            return None
        checkpoint = self.read_json(self.checkpoint_path)
        verify_integrity_hash(checkpoint)
        return checkpoint

    def save_checkpoint(self, checkpoint: dict[str, Any]) -> None:
        self.write_json(self.checkpoint_path, checkpoint)

    def episodes_hash(self) -> str:
        return document_hash(self.load_episodes())

    def patterns_hash(self) -> str:
        return document_hash(self.load_patterns())

    def checkpoint_matches_episodes(self, checkpoint: dict[str, Any]) -> bool:
        return checkpoint.get("episodes_integrity_hash") == self.episodes_hash()

    def checkpoint_matches_patterns(self, checkpoint: dict[str, Any]) -> bool:
        expected_hash = checkpoint.get("collective_intelligence_integrity_hash")
        patterns = self.load_patterns()
        if expected_hash is None:
            return not patterns
        return expected_hash == document_hash(patterns)

    def write_stale_temp_for_test(self) -> Path:
        temp_path = self.root / "checkpoint.json.interrupted.tmp"
        temp_path.write_text('{"partial": true', encoding="utf-8")
        return temp_path
