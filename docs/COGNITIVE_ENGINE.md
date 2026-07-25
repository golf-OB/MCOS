# Cognitive Engine

O `UniversalCognitiveModel` instancia os 16 Engines a partir de um registro canônico, produz o envelope, valida cobertura, cria índices e controla a sequência do pipeline.

Contrato mínimo:

```python
envelope = cognitive_core.analyze(content, origin=origin, kind=kind, context=context)
validate_cognitive_envelope(envelope, ready_for_storage=True)
```

Uma implementação alternativa é compatível somente se preservar nomes, semântica, estados, ordenação do pipeline e comportamento de rejeição. Heurísticas podem enriquecer Engines; não podem ocultar `unknown` nem promover inferência a fato.

