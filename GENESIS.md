---
document: GENESIS
layer: Implementacao
depends_on:
  - LEIS
  - ENVIRONMENT
  - PROJECT_SEED
  - SOUL
  - DNA
  - UNIVERSAL_COGNITIVE_MODEL
  - organismo_cognitivo_mestre
  - METABOLISM
  - CONSCIOUSNESS
  - EPISTEMOLOGY
  - MEMORY
  - COLLECTIVE_INTELLIGENCE
consumed_by: []
defines:
  - Escopo do MVP (Versao 0.1)
  - Ciclo de vida operacional (End-to-End)
  - Contratos de dados minimos (cognitive_envelope, stimulus, decision, vital_pulse, collective_pattern)
  - Criterios de validacao e testes
  - Estrutura fisica de persistencia local (checkpoint.json, memory_compacted.json e collective_patterns.json)
immutable: false
version: 0.1
---

# GENESIS.md


> O primeiro ciclo vital funcional do Organismo Cognitivo.
>
> Este documento define a arquitetura minima, os contratos e os criterios de validacao para implementar o primeiro prototipo do Organismo (Versao 0.1). O objetivo nao e construir todo o Neocortex, mas sim provar que a ontologia de persistencia, continuidade e auto-observacao funciona em codigo.

---

## 1. Escopo do MVP (Versao 0.1)

O prototipo inicial deve executar em ambiente local via Command Line Interface (CLI), utilizando persistencia em arquivos JSON locais e uma API de LLM (local ou remota) desacoplada como lobulo de capacidade linguistica.

### O Ciclo de Vida do Genesis (End-to-End)

```text
[Despertar] 
   -> Carregar estado operacional anterior (vital_pulse ou main carrega checkpoint.json)
   -> Validar hash de integridade, assinaturas de escrita e schema_version do checkpoint e da Soul
   -> Detectar e limpar arquivos temporarios (.tmp) orfaos de interrupcoes anteriores
   -> Ler configuracao do ambiente local (config/env.json)
[Percepcao]
   -> Capturar prompt da CLI (stimulus.detected)
[Mediacao Cognitiva Universal]
   -> Classificar a entrada e executar os dezesseis Engines
   -> Validar, enriquecer, relacionar com memoria, avaliar metacognicao e indexar
[Raciocinio]
   -> Roteador de modelo envia payload com Cognitive Envelope e contexto recuperado
[Auto-Observacao]
   -> Avaliar risco e coerencia da resposta candidata contra regras da Soul
[Acao]
   -> Exibir resposta no console (action.completed)
[Consolidaçao e Compactacao]
   -> Memory Admission Gate recusa qualquer episodio sem envelope valido
   -> Executar compactacao rastreavel do historico recente em storage/memory_compacted.json
   -> Registrar ou atualizar padroes autorizados em storage/collective_patterns.json
   -> Salvar snapshot em checkpoint.json de forma atomica no mesmo volume fisico
[Encerramento]
   -> Salvar pendencias abertas e desligar de forma controlada
```

---

## 2. Contratos de Dados Minimos

Para garantir a independencia tecnica descrita no [DNA.md](DNA.md), utilizaremos contratos versionados serializados em JSON.

### 2.0 Cognitive Envelope universal

`schemas/cognitive_envelope.json` e o contrato transversal. `stimulus`, `decision`, `event`, `memory_candidate`, itens de conhecimento e padroes coletivos o incorporam sem remover seus campos legados. A implementacao de referencia em `organismo_cognitivo/core/cognitive_model.py`:

- executa Identity, Purpose, Causality, Agency, Process, Resource, Spatial, Temporal, Scale, Obstacle, Evidence, Consequence, Confidence, Probability, Priority e Alternative Engines;
- registra valores como `explicit`, `derived`, `unknown` ou `not_applicable`;
- cria indices de recuperacao e rastro das onze etapas;
- bloqueia persistencia antes de todas as etapas pre-armazenamento;
- conclui learning e feedback depois da escrita atomica.

### 2.1 Evento Cognitivo
Toda mensagem no barramento de eventos sincronos deve respeitar a estrutura:

```json
{
  "event_id": "uuid-v4",
  "timestamp": "ISO-8601",
  "type": "stimulus.detected",
  "origin": "interface.cli",
  "confidence": 1.0,
  "payload": {
    "content": "pergunta do usuario aqui"
  },
  "context_correlation_id": "uuid-v4"
}
```

### 2.2 Estado de Memoria Episodica local (`storage/memory_episodic.json`)
Armazenamento dos episodios vividos, encapsulado em um objeto versionado:

```json
{
  "schema_version": "0.1",
  "episodes": [
    {
      "session_id": "uuid-v4",
      "timestamp": "ISO-8601",
      "input_event_id": "uuid-v4",
      "prompt": "...",
      "response": "...",
      "confidence": 0.85,
      "has_pending_investigation": false,
      "tokens_consumed": 412
    }
  ]
}
```

### 2.3 Checkpoint de Continuidade (`storage/checkpoint.json`)
Arquivo de estado carregado no runtime pelo `vital_pulse.py` (ou `main.py`) ao despertar para reidratar a memoria operacional, validar integridade e reabrir pendencias.

```json
{
  "schema_version": "0.1",
  "last_checkpoint_timestamp": "ISO-8601",
  "active_session_id": "uuid-v4",
  "memory_cursor": "ultimo-event-id-processado",
  "integrity_hash": "sha256-hash-dos-episodios-associados",
  "collective_intelligence_integrity_hash": "sha256-hash-dos-padroes-associados",
  "soul_integrity_hash": "sha256-hash-do-soul-md-esperado",
  "pending_tasks": [
    {
      "task_id": "uuid-v4",
      "description": "Investigar termo X nao resolvido na ultima interacao",
      "priority_score": 0.7
    }
  ],
  "environment_hash": "sha256-hash-das-specs-do-computador-local"
}
```

### 2.4 Memoria Compactada (`storage/memory_compacted.json`)
Armazenamento das memorias compactadas pelo Compactador Cognitivo, estruturado em um objeto versionado que contem a representacao cognitiva utilizavel pela LLM:

```json
{
  "schema_version": "0.1",
  "compacted_contexts": [
    {
      "compaction_id": "uuid-v4",
      "timestamp": "ISO-8601",
      "range": {
        "start_timestamp": "ISO-8601",
        "end_timestamp": "ISO-8601",
        "start_event_id": "uuid-v4",
        "end_event_id": "uuid-v4"
      },
      "source_event_ids": ["uuid-v4", "..."],
      "detected_patterns": [
        {
          "pattern": "Descricao do padrao cognitivo observado no periodo",
          "relevance_score": 0.9
        }
      ],
      "pending_knowledge_gaps": [
        {
          "gap_id": "uuid-v4",
          "description": "Assunto nao compreendido ou inconcludente durante o periodo"
        }
      ],
      "marked_uncertainties": [
        {
          "target": "Fato ou hipotese sob investigacao",
          "confidence_level": 0.4,
          "reason": "Evidencia conflitante entre as interacoes X e Y"
        }
      ],
      "exhibits_exceptions": [
        "Instrucao ou comportamento fora do padrao detectado"
      ],
      "source_data_hash": "sha256-hash-dos-episodios-originais-compactados",
      "context_representation": {
        "summary": "Resumo condensado e contextualizado que a LLM recupera diretamente para reidratar o prompt",
        "key_facts": [
          "Fato operacional A consolidado no periodo Y"
        ],
        "relationships": [
          {
            "subject": "termo A",
            "predicate": "associado_a",
            "object": "termo B"
          }
        ]
      }
    }
  ]
}
```

### 2.5 Padroes do NIC (`storage/collective_patterns.json`)

O arquivo contem apenas padroes canonicos. Evidencias usam referencias opacas; padroes segmentados e coletivos nao armazenam identificadores individuais ou payloads brutos.

```json
{
  "schema_version": "0.1",
  "patterns": [
    {
      "schema_version": "0.1",
      "pattern_id": "uuid-v4",
      "pattern_key": "sha256-da-afirmacao-metrica-escopo-contexto-efeito",
      "statement": "CTAs diretos aumentam conversao",
      "metric": "conversion_rate",
      "scope": {
        "level": "segment",
        "segment": { "industry": "restaurant" },
        "aggregation": { "anonymized": true, "contributor_count": 12 }
      },
      "context": { "asset": "landing_page", "channel": "paid_search" },
      "effect": {
        "direction": "positive",
        "magnitude": 0.087,
        "unit": "relative_change"
      },
      "evidence": [
        {
          "source_id": "ref:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
          "polarity": "supports",
          "quality": 0.9,
          "sample_size": 184,
          "observed_at": "2026-07-20T12:00:00+00:00",
          "method": "controlled_experiment"
        }
      ],
      "confidence": {
        "score": 0.82,
        "method": "operational_confidence_v1",
        "threshold": 0.7,
        "components": {
          "evidence_quality": 0.9,
          "sample_support": 1.0,
          "source_diversity": 0.67,
          "recency": 0.98,
          "agreement": 1.0
        },
        "computed_at": "2026-07-20T12:00:00+00:00"
      },
      "status": "active",
      "created_at": "2026-07-20T12:00:00+00:00",
      "updated_at": "2026-07-20T12:00:00+00:00"
    }
  ]
}
```

O contrato completo e versionado em `schemas/collective_pattern.json`.

### 2.6 Regras da Soul (`config/soul_rules.json`)
Este arquivo nao deve ser editado manualmente em paralelo. Ele e um artefato de leitura gerado por script que extrai regras de conduta do [SOUL.md](SOUL.md).

```json
{
  "soul_source_hash": "sha256-hash-do-arquivo-SOUL-md",
  "version": "1.0",
  "generated_at": "ISO-8601",
  "rules": [
    "A identidade pertence ao Organismo, nao ao modelo.",
    "Toda conclusao sobre o mundo deve ser revisavel."
  ]
}
```

---

## 3. Protocolo de Escrita Atomica

Para garantir a resiliencia contra interrupcoes abruptas (queda de energia, encerramento de processo), toda escrita do checkpoint e das memorias pelo runtime deve seguir obrigatoriamente estes passos:

1. **Escrita em Arquivo Temporario:** Gravar os dados serializados em um arquivo temporario local no mesmo diretorio de destino (ex: `storage/checkpoint.json.tmp`).
2. **Sincronizacao de Disco (Flush/Fsync):** Executar a gravacao fisica dos buffers no disco usando metodos do SO (como `os.fsync` no descritor de arquivo em Python).
3. **Substituicao Atomica (Rename):** Renomear o arquivo temporario para o destino final (ex: de `checkpoint.json.tmp` para `checkpoint.json`) usando `os.replace` em Python.

> [!IMPORTANT]
> A substituicao atomica via `os.replace` (ou a chamada de sistema equivalente no Windows/POSIX) e **garantida como atomica apenas quando o arquivo temporario e o arquivo final estao no mesmo volume fisico e sistema de arquivos**. Por isso, os arquivos `.tmp` devem sempre ser gerados dentro do proprio diretorio `storage/`, evitando que o rename degenere em copia e remocao entre discos fisicos distintos.

---

## 4. Estrutura de Diretorios Inicial Proposta

> Estado atual: `config/` vive na raiz do repositorio, enquanto o pacote executavel e `organismo_cognitivo/`. A arvore abaixo representa a anatomia do runtime; a estrutura real inclui tambem `tests/` na raiz e usa `organismo_cognitivo/storage/` apenas para estado local ignorado pelo Git.

O diretorio `core/` inclui ainda `cognitive_model.py`, fonte executavel dos dezesseis Engines, do envelope e do pipeline universal; `schemas/cognitive_envelope.json` reside na raiz do repositorio junto aos demais contratos.

```text
organismo_cognitivo/
│
├── config/
│   ├── env.example.json         # Modelo de configuracao do ambiente (versionado)
│   ├── env.json                 # Instancia local do ENVIRONMENT.md (ignorado no Git, sem segredos)
│   └── soul_rules.json          # Regras geradas e compiladas a partir de SOUL.md (somente leitura)
│
├── core/
│   ├── nervous_system.py        # Barramento síncrono basico de eventos
│   ├── identity.py              # Validador de integridade e regras da Soul
│   ├── memory_manager.py        # Escrita atomica e validacao de hash/schema
│   ├── compactor.py             # Implementacao da compactacao rastreavel
│   ├── collective_intelligence.py # Registro, confianca e consulta de padroes
│   └── vital_pulse.py           # Runtime principal, bootloader e persistencia do estado
│
├── lobes/
│   ├── base_lobe.py             # Classe abstrata de capacidade
│   ├── mock_linguistic_lobe.py  # Lóbulo falso de teste deterministico para ignorancia
│   └── linguistic_lobe.py       # Integracao real com LLM
│
├── storage/
│   ├── memory_episodic.json     # Registro historico síncrono versionado
│   ├── memory_compacted.json    # Resultados da compactacao cognitivo-semantica versionados
│   ├── collective_patterns.json # Padroes contextuais versionados do NIC
│   └── checkpoint.json          # Snapshot atomico do estado de continuidade
│
├── main.py                      # CLI de execucao
└── requirements.txt             # Dependencias
```

---

## 5. O Teste de Resiliencia e Ignorancia (Validacao do MVP)

Para provar a arquitetura sem depender da obediencia de prompts de LLM e garantir robustez contra falhas fisicas no Windows real, o primeiro teste do MVP deve executar de forma deterministica os seguintes cenarios:

### Cenario 1: Ciclo Basico com Ignorancia e Compactacao
1. **Despertar Sem Estado:** `main.py` inicializa, nao encontra `checkpoint.json` e cria a estrutura inicial em `storage/`.
2. **Leitura e Hash:** O runtime calcula e armazena os hashes de integridade da Soul e das estruturas iniciais.
3. **Pergunta Desconhecida:** O usuario envia uma pergunta. O `MockLinguisticLobe` retorna a sinalizacao de desconhecimento (`knowledge_gap`).
4. **Auto-Observacao e Agenda:** A auto-observacao detecta o gap, rebaixa a confianca da interacao para zero e adiciona uma tarefa pendente de investigacao.
5. **Compactacao Rastreavel:** O ciclo de consolidacao e executado: a interacao recente e gravada no JSON versionado `memory_episodic.json` e compactada em `memory_compacted.json` gerando a respectiva `context_representation` compactada com metadados de gap e o hash das entradas.
6. **Gravacao Atomica:** O checkpoint final com a pendencia e gravado de forma atomica em `checkpoint.json`.

### Cenario 2: Queda Apos fsync do .tmp
1. **Escrita Parcial:** Durante a gravacao do checkpoint, o runtime executa o `fsync` do `checkpoint.json.tmp`.
2. **Simulacao de Queda:** O processo e encerrado de forma abrupta por forca (ex: `os._exit()`) antes da chamada de replace/rename.
3. **Recuperacao no Despertar:** Ao reiniciar, o `vital_pulse.py` identifica o arquivo temporario `.tmp` orfao e verifica que o `checkpoint.json` final anterior esta intacto e possui hash de integridade valido. O runtime descarta o `.tmp` orfao de forma segura e reidrata a sessao a partir do ultimo checkpoint de fato gravado.

### Cenario 3: Queda Antes do Replace (Falha de Integridade)
1. **Corrupcao Forcada:** O arquivo `checkpoint.json` e removido ou corrompido forçadamente no meio do processo para simular uma falha grave do sistema de arquivos durante a substituicao.
2. **Detecao de Quebra:** Ao reiniciar, o runtime tenta ler o `checkpoint.json`, falha na assinatura de integridade (`integrity_hash` nao confere com a soma dos episodios) ou na versao do schema.
3. **Comportamento Seguro:** O runtime bloqueia a execucao, recusa inicializar a sessao com dados corrompidos para nao poluir o historico cognitivo, e gera um log auditavel de falha grave na CLI exigindo a intervencao ou rollback do operador humano.

### Cenario 4: Inteligencia Coletiva com Isolamento

1. **Registro:** Evidencias de uma coorte com tres ou mais contribuidores criam um padrao com confianca explicavel.
2. **Contradicao:** Nova evidencia contraria atualiza o mesmo padrao, reduz confianca e pode leva-lo ao estado `contested`.
3. **Privacidade:** Padroes segmentados ou coletivos com identificadores individuais sao rejeitados.
4. **Acesso:** Uma entidade nao recupera padrao individual pertencente a outra.
5. **Continuidade:** O hash dos padroes integra o checkpoint e adulteracoes bloqueiam o despertar.

### Cenario 5: Portao Cognitivo Universal

1. Uma entrada recebe envelope com exatamente dezesseis dimensoes.
2. Dimensoes sem base permanecem `unknown` e aparecem nos indices de lacunas.
3. O lobulo recebe o envelope antes de produzir resposta.
4. `MemoryManager` rejeita episodio sem envelope ou com etapa pre-armazenamento pendente.
5. Episodio persistido conclui `storage`, `learning` e `feedback` em ordem.
6. Compactacao preserva indices e projecoes dimensionais das fontes.

---

## 6. Lóbulo Linguistico Real Opcional

O Genesis 0.1 inicia com `mock/genesis` para manter os testes deterministas. O runtime tambem suporta `ollama/<modelo>` como capacidade linguistica local, sem mudar a identidade, memoria ou regras do Organismo.

Para ativar um modelo local, altere `config/env.json`:

```json
{
  "modelos": {
    "default_linguistic_model": "ollama/llama3",
    "api_endpoints": {
      "ollama": "http://localhost:11434/api"
    }
  }
}
```

O adaptador envia requisicoes somente ao endpoint Ollama configurado. Se o servico estiver indisponivel, a CLI informa a falha e nao grava uma resposta ficticia como experiencia valida. O Mock continua sendo a referencia para os testes de continuidade e auto-observacao deterministica.
