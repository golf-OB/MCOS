---
document: CHANGELOG
layer: Governanca
depends_on: []
consumed_by: []
defines:
  - Historico cronologico e auditavel de mudancas do repositorio
  - Convencoes para registrar alteracoes arquiteturais, operacionais e documentais
  - Separacao entre historico do projeto e memoria do Organismo
scope: repository_history
excluded_from_boot_sequence: true
immutable: false
version: 0.1
---

# CHANGELOG.md

> Registro cronologico das mudancas verificaveis do repositorio.
>
> Este arquivo preserva a historia de engenharia do projeto. Ele nao e uma
> camada cognitiva, nao participa da sequencia de despertar e nao substitui
> `MEMORY.md` ou a memoria operacional persistida.

## Como usar este registro

- Registre mudancas depois que elas existirem no repositorio e puderem ser verificadas.
- Agrupe alteracoes por versao ou por marco de desenvolvimento.
- Use as secoes `Added`, `Changed`, `Fixed`, `Security`, `Deprecated` e `Removed` quando forem aplicaveis.
- Descreva o efeito da mudanca, os arquivos ou contratos afetados e a forma de validacao quando isso for relevante.
- Nao use o changelog para registrar estimulos, episodios, hipoteses ou conhecimento do Organismo. Esses itens pertencem aos mecanismos definidos em `MEMORY.md` e `EPISTEMOLOGY.md`.
- Nao trate um item do changelog como autorizacao para modificar Leis, Soul ou DNA. Mudancas nessas camadas continuam sujeitas a governanca, evidencia e validacao ontologica.

## [Unreleased]

### Added

- `UNIVERSAL_COGNITIVE_MODEL.md`, `README.md`, indice, glossario, visoes por subsistema e ADR-0003 como arquitetura canonica do Modelo Cognitivo Universal.
- Dezesseis Engines permanentes e `Cognitive Envelope` versionado com lacunas explicitas, metacognicao, indices e rastro das onze etapas.
- Implementacao `organismo_cognitivo/core/cognitive_model.py`, portao de admissao da memoria e mediacao previa do lobulo linguistico.
- Schema `schemas/cognitive_envelope.json` incorporado a estimulos, decisoes, eventos, candidatos a memoria, conhecimento e padroes coletivos.
- `CHANGELOG.md` como registro de evolucao do repositorio, separado da memoria cognitiva e da sequencia de boot.
- `COLLECTIVE_INTELLIGENCE.md` e `RFC-0002_NUCLEO_INTELIGENCIA_COLETIVA.md` para separar padroes probabilisticos de memoria factual e conhecimento epistemico.
- Contrato `schemas/collective_pattern.json`, persistencia atomica em `collective_patterns.json` e implementacao do NIC em `organismo_cognitivo/core/collective_intelligence.py`.
- Registro, atualizacao por chave semantica, confianca operacional explicavel, decaimento temporal, contradicao e consulta contextual de padroes.
- Capacidade `CAP-0005 LearnCollectivePatterns` e testes de privacidade, isolamento, obsolescencia, continuidade e deteccao de adulteracao.

### Changed

- A ontologia, o despertar e todos os orgaos cognitivos passam a depender do Modelo Cognitivo Universal entre DNA e Enciclopedia.
- Memoria, compactacao, Inteligencia Coletiva, prompts de agentes, eventos e decisoes passam a preservar dimensoes universais sem remover campos legados.
- As antigas perguntas dimensionais tornam-se apenas aliases pedagogicos de funcoes permanentes, nao um checklist opcional.
- A ontologia e a sequencia de despertar agora posicionam a Inteligencia Coletiva depois de Epistemologia e Memoria e antes de Genesis.
- A Constituicao foi conectada como primeira camada da sequencia de despertar, completando a dependencia ja declarada por `ontology.yaml`.
- O checkpoint passou a proteger tambem o hash da persistencia de padroes; checkpoints antigos sem esse campo permanecem legiveis para migracao.
- O dashboard e os geradores de grafo/dados passaram a reconhecer a camada `Aprendizagem` e a capacidade do NIC.
- O gerador de dados deixou de abreviar IDs de camada de forma colisiva, ordena a travessia do repositorio e agora bloqueia qualquer `id` ou `org_id` duplicado.

### Security

- `dashboard/repo_data.json` deixa de incorporar configuracao local ignorada e memoria operacional privada; o gerador exclui `config/env.json` e `organismo_cognitivo/storage/`.
- Padroes segmentados e coletivos exigem agregacao anonimizada e coorte minima de tres contribuidores.
- Consultas impedem acesso a padroes individuais de outra entidade; eventos do NIC omitem identificadores individuais e evidencias brutas.

## [0.1.0] - 2026-07-17

### Added

- Camadas fundadoras documentadas: `LEIS.md`, `ENVIRONMENT.md`, `PROJECT_SEED.md`, `SOUL.md`, `DNA.md`, `organismo_cognitivo_mestre.md` e `MEMORY.md`.
- Camadas complementares para dinamica, consciencia e validacao de conhecimento: `METABOLISM.md`, `CONSCIOUSNESS.md` e `EPISTEMOLOGY.md`.
- Ontologia declarativa em `ontology.yaml`, validacao de dependencias bidirecionais em `validate_ontology.py` e grafo Mermaid gerado em `dependency_graph.md`.
- Especificacao do MVP em `GENESIS.md`, com contratos JSON para estimulos, decisoes, eventos e candidatos de memoria.
- Runtime local em Python para o ciclo vital inicial, incluindo pulso vital, sistema nervoso, memoria episodica, compactacao cognitiva, checkpoints e lobulos linguisticos intercambiaveis.
- Lobo linguistico deterministico para testes e adaptador opcional para Ollama, preservando o desacoplamento entre identidade do Organismo e modelos de linguagem.
- Configuracao de ambiente local por `config/env.json`, modelo versionavel em `config/env.example.json` e exclusao de dados locais e segredos em `.gitignore`.

### Changed

- A arquitetura foi organizada por camadas de leis, ambiente, despertar, identidade, DNA, constituicao, memoria e implementacao, em vez de depender de um unico documento monolitico.
- A compactacao passou a ser tratada como transformacao de experiencia em representacoes mais densas, com preservacao de procedencia, lacunas e incertezas relevantes.

### Fixed

- O boot do checkpoint foi atribuido ao runtime, mantendo `PROJECT_SEED.md` como protocolo para operadores e LLMs.
- A persistencia JSON do MVP usa escrita atomica com arquivo temporario, `fsync` e substituicao atomica; checkpoints incluem versao de schema e hash de integridade.
- O teste de resiliencia foi isolado de comportamento nao deterministico de modelos por meio de um lobo linguistico falso controlado.

### Security

- O arquivo de configuracao real e os dados de persistencia local foram retirados do controle de versao por padrao.
- A Soul possui diretriz de compilacao para uma representacao verificavel, vinculada ao hash do Markdown de origem antes do boot.

## Convencao de proximas entradas

Uma entrada futura deve informar, quando aplicavel:

1. o marco ou versao em que a mudanca ocorreu;
2. a categoria da alteracao;
3. a capacidade, contrato ou documento afetado;
4. o impacto esperado na continuidade, seguranca ou compatibilidade;
5. o comando, teste ou criterio usado para validacao.

O changelog registra o que mudou. As justificativas profundas, alternativas e decisoes arquiteturais devem permanecer em RFCs, na Constituicao e nos documentos especializados.
