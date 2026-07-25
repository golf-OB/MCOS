from __future__ import annotations

from typing import Any
from uuid import uuid4

from .contracts import document_hash, utc_now


def compact_episodes(episodes: list[dict[str, Any]]) -> dict[str, Any]:
    gaps = [
        {
            "gap_id": episode["knowledge_gap_id"],
            "description": episode["knowledge_gap"],
        }
        for episode in episodes
        if episode.get("knowledge_gap")
    ]
    source_event_ids = [episode["input_event_id"] for episode in episodes]
    cognitive_envelopes = [episode["cognitive_envelope"] for episode in episodes]
    summary = f"{len(episodes)} episodio(s) consolidados; {len(gaps)} gap(s) de conhecimento aberto(s)."

    return {
        "compaction_id": str(uuid4()),
        "timestamp": utc_now(),
        "range": {
            "start_timestamp": episodes[0]["timestamp"],
            "end_timestamp": episodes[-1]["timestamp"],
            "start_event_id": source_event_ids[0],
            "end_event_id": source_event_ids[-1],
        },
        "source_event_ids": source_event_ids,
        "cognitive_indexes": sorted(
            {
                index
                for envelope in cognitive_envelopes
                for index in envelope.get("indexes", [])
            }
        ),
        "cognitive_dimensions": {
            key: [envelope["dimensions"][key] for envelope in cognitive_envelopes]
            for key in cognitive_envelopes[0]["dimensions"]
        },
        "detected_patterns": [
            {
                "pattern": "knowledge_gap_detected",
                "relevance_score": 1.0,
            }
        ] if gaps else [],
        "pending_knowledge_gaps": gaps,
        "marked_uncertainties": [
            {
                "target": gap["description"],
                "confidence_level": 0.0,
                "reason": "MockLinguisticLobe declarou cobertura insuficiente.",
            }
            for gap in gaps
        ],
        "exhibits_exceptions": [],
        "source_data_hash": document_hash(episodes),
        "context_representation": {
            "summary": summary,
            "key_facts": [],
            "relationships": [],
            "recovery_conditions": [
                "Recuperar episodios de origem quando uma decisao exigir detalhes.",
            ],
        },
    }
