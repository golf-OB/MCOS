from __future__ import annotations

import json
import unittest

from organismo_cognitivo.lobes.factory import build_linguistic_lobe
from organismo_cognitivo.lobes.mock_linguistic_lobe import MockLinguisticLobe
from organismo_cognitivo.lobes.ollama_linguistic_lobe import OllamaLinguisticLobe


class FakeResponse:
    def __init__(self, body: dict[str, object]) -> None:
        self.body = body

    def __enter__(self) -> "FakeResponse":
        return self

    def __exit__(self, exc_type: object, exc: object, traceback: object) -> None:
        return None

    def read(self) -> bytes:
        return json.dumps(self.body).encode("utf-8")


class LinguisticLobeTests(unittest.TestCase):
    def test_factory_selects_mock_lobe(self) -> None:
        lobe = build_linguistic_lobe(
            {"modelos": {"default_linguistic_model": "mock/genesis"}}
        )

        self.assertIsInstance(lobe, MockLinguisticLobe)

    def test_factory_selects_ollama_lobe(self) -> None:
        lobe = build_linguistic_lobe(
            {
                "modelos": {
                    "default_linguistic_model": "ollama/llama3",
                    "api_endpoints": {"ollama": "http://localhost:11434/api"},
                },
                "ferramentas": {"max_execution_time_seconds": 20},
            }
        )

        self.assertIsInstance(lobe, OllamaLinguisticLobe)
        self.assertEqual(lobe.model, "llama3")
        self.assertEqual(lobe.timeout_seconds, 20)

    def test_ollama_lobe_builds_request_and_returns_response(self) -> None:
        captured: dict[str, object] = {}

        def opener(request: object, timeout: int) -> FakeResponse:
            captured["request"] = request
            captured["timeout"] = timeout
            return FakeResponse({"message": {"content": "Resposta local."}})

        lobe = OllamaLinguisticLobe(
            "llama3",
            "http://localhost:11434/api",
            timeout_seconds=12,
            opener=opener,
        )
        result = lobe.respond("Explique continuidade cognitiva.")

        request = captured["request"]
        body = json.loads(request.data.decode("utf-8"))
        self.assertEqual(request.full_url, "http://localhost:11434/api/chat")
        self.assertEqual(captured["timeout"], 12)
        self.assertEqual(body["model"], "llama3")
        self.assertFalse(body["stream"])
        self.assertEqual(result.response, "Resposta local.")
        self.assertIsNone(result.knowledge_gap)

    def test_ollama_lobe_translates_knowledge_gap_marker(self) -> None:
        def opener(request: object, timeout: int) -> FakeResponse:
            return FakeResponse(
                {
                    "message": {
                        "content": "KNOWLEDGE_GAP: protocolo X-17\nPreciso investigar esse assunto."
                    }
                }
            )

        lobe = OllamaLinguisticLobe("llama3", "http://localhost:11434/api", opener=opener)
        result = lobe.respond("O que e X-17?")

        self.assertEqual(result.confidence, 0.0)
        self.assertEqual(result.knowledge_gap, "protocolo X-17")
        self.assertEqual(result.response, "Preciso investigar esse assunto.")
