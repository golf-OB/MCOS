# Organismo Cognitivo

O Organismo Cognitivo é uma arquitetura computacional persistente que coordena identidade, memória, raciocínio, aprendizado, decisão e auto-observação. Seu núcleo atual é o [Modelo Cognitivo Universal](UNIVERSAL_COGNITIVE_MODEL.md): toda informação passa por 16 funções cognitivas permanentes antes de ser usada ou armazenada.

## Comece aqui

1. Leia [PROJECT_SEED.md](PROJECT_SEED.md) para o protocolo de despertar.
2. Use [organismo_cognitivo_mestre.md](organismo_cognitivo_mestre.md) como enciclopédia integradora.
3. Consulte [UNIVERSAL_COGNITIVE_MODEL.md](UNIVERSAL_COGNITIVE_MODEL.md) para o contrato normativo das funções e do pipeline.
4. Navegue pelo [índice de documentação](docs/DOCUMENTATION_INDEX.md) e pelo [glossário](docs/GLOSSARY.md).
5. Veja [GENESIS.md](GENESIS.md) para a implementação executável do MVP.

## Princípio operacional

```text
entrada -> modelo cognitivo universal -> contexto/raciocínio/decisão
        -> portão de memória -> aprendizado -> realimentação
```

Uma dimensão desconhecida não é omitida nem inventada: ela é registrada como lacuna explícita. Escritas novas sem `cognitive_envelope` válido são rejeitadas.

## Execução e validação

```powershell
python -m organismo_cognitivo --once "O que devemos investigar agora?"
python -m unittest discover -s tests -v
python validate_ontology.py
python validators/validate_capabilities.py
```

O runtime usa apenas a biblioteca padrão. As validações de repositório podem aproveitar dependências já disponíveis no ambiente de desenvolvimento.

## Mapa rápido

- Constituição e identidade: `CONSTITUTION.md`, `LEIS.md`, `SOUL.md`
- Arquitetura e integração: `DNA.md`, `UNIVERSAL_COGNITIVE_MODEL.md`, `organismo_cognitivo_mestre.md`
- Operação: `METABOLISM.md`, `CONSCIOUSNESS.md`, `GENESIS.md`
- Conhecimento e continuidade: `EPISTEMOLOGY.md`, `MEMORY.md`, `COLLECTIVE_INTELLIGENCE.md`
- Visões por subsistema: `docs/`
- Contratos executáveis: `schemas/`
- Implementação: `organismo_cognitivo/`

