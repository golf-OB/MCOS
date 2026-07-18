from __future__ import annotations

from typing import Any

from .compactor import compact_episodes
from .storage import Storage


class MemoryManager:
    def __init__(self, storage: Storage) -> None:
        self.storage = storage

    def record_episode(self, episode: dict[str, Any]) -> None:
        self.storage.append_episode(episode)

    def compact(self) -> dict[str, Any] | None:
        episodes = self.storage.load_episodes()
        if not episodes:
            return None
        compaction = compact_episodes(episodes)
        self.storage.append_compaction(compaction)
        return compaction
