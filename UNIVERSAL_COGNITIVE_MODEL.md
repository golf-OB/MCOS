---
document: UNIVERSAL_COGNITIVE_MODEL
layer: CognicaoUniversal
depends_on:
  - LEIS
  - ENVIRONMENT
  - PROJECT_SEED
  - SOUL
  - DNA
consumed_by:
  - organismo_cognitivo_mestre
  - METABOLISM
  - CONSCIOUSNESS
  - EPISTEMOLOGY
  - MEMORY
  - COLLECTIVE_INTELLIGENCE
  - GENESIS
defines:
  - Modelo Cognitivo Universal e suas dezesseis funcoes permanentes
  - Cognitive Envelope canonico e estados de preenchimento
  - Pipeline cognitivo obrigatorio de entrada a realimentacao
  - Portao de admissao da memoria, respostas, decisoes e aprendizado
  - Compatibilidade aditiva com registros anteriores ao modelo
immutable: true
version: 1.0
---

# Modelo Cognitivo Universal

> Toda informação recebida, produzida, recuperada ou persistida pelo Organismo é mediada por funções cognitivas universais antes de influenciar memória, resposta, decisão ou aprendizado.

Este documento é a fonte normativa das funções. As antigas perguntas permanecem apenas como aliases pedagógicos e de migração; não são o modelo. Cada função é um módulo permanente, invocável, observável e versionado do `Universal Cognitive Core`.

## 1. Invariante central

Uma unidade de informação pode ser incompleta, mas não pode ser estruturalmente silenciosa. Quando uma dimensão não puder ser determinada, o Engine correspondente registra `unknown`, confiança `0.0` e a lacuna resultante. O Organismo jamais inventa um valor apenas para completar o envelope.

```text
informação válida para uso cognitivo
  = 16 funções presentes
  + procedência
  + lacunas explícitas
  + avaliação metacognitiva
  + rastro do pipeline
```

É proibido persistir um novo episódio, conhecimento, plano, decisão ou padrão sem `cognitive_envelope` válido. Leitores legados podem ser adaptados; escritores novos não podem contornar o portão.

## 2. As funções cognitivas universais

### 2.1 Cognição estrutural

| Chave canônica | Módulo permanente | Alias legado | Responsabilidade funcional |
| --- | --- | --- | --- |
| `identity` | Identity Engine | O quê? | Delimita o objeto, evento, conceito ou estado observado. |
| `purpose` | Purpose Engine | Para quê? | Explicita finalidade, objetivo e critério de sucesso. |
| `causality` | Causality Engine | Por quê? | Representa origem, motivação e hipóteses causais sem confundir correlação com causa. |
| `agency` | Agency Engine | Quem? | Identifica atores, autoridades, afetados e sistemas participantes. |
| `process` | Process Engine | Como? | Modela método, procedimento, execução e transições. |
| `resources` | Resource Engine | Com quê? | Mapeia ferramentas, energia, conhecimento, dinheiro, infraestrutura e dependências. |
| `space` | Spatial Engine | Onde? | Situa ambiente físico, lógico, social, jurisdicional ou computacional. |
| `time` | Temporal Engine | Quando? | Representa instante, duração, frequência, sequência, validade e dependências temporais. |
| `scale` | Scale Engine | Quanto? | Quantifica volume, custo, tamanho, intensidade, impacto e limites. |

### 2.2 Cognição analítica

| Chave canônica | Módulo permanente | Alias legado | Responsabilidade funcional |
| --- | --- | --- | --- |
| `obstacles` | Obstacle Engine | O que impede? | Expõe restrições, riscos, conflitos, gargalos e condições de falha. |
| `evidence` | Evidence Engine | Como saber? | Liga afirmações a fontes, observações, testes, métricas e critérios de refutação. |
| `consequences` | Consequence Engine | E depois? | Projeta efeitos diretos, indiretos, cumulativos e de segunda ordem. |

### 2.3 Metacognição

| Chave canônica | Módulo permanente | Alias legado | Responsabilidade funcional |
| --- | --- | --- | --- |
| `confidence` | Confidence Engine | Qual o grau de certeza? | Qualifica a robustez atual da interpretação ou conclusão. |
| `probability` | Probability Engine | Qual a chance? | Estima ocorrência futura sem substituir confiança epistemológica. |
| `priority` | Priority Engine | Merece atenção agora? | Calcula saliência dinâmica segundo objetivo, urgência, risco, custo e dependências. |
| `alternatives` | Alternative Engine | Existe opção melhor? | Produz e compara caminhos concorrentes, incluindo adiar ou não agir. |

## 3. Cognitive Envelope

O contrato executável está em `schemas/cognitive_envelope.json`. Sua implementação de referência está em `organismo_cognitivo/core/cognitive_model.py`.

Cada envelope contém:

- identidade e versão do modelo;
- origem, classificação e instante de criação;
- as 16 dimensões com Engine, camada, estado, valor, confiança e referências de evidência;
- relações com memórias e correlação operacional;
- síntese metacognitiva com cobertura, confiança, probabilidade, prioridade, alternativas e lacunas;
- índices semânticos;
- rastro ordenado do pipeline.

### Estados de dimensão

| Estado | Significado | Pode reivindicar valor? |
| --- | --- | --- |
| `explicit` | Fornecido por fonte ou contexto identificável. | Sim. |
| `derived` | Produzido por regra, cálculo ou inferência rastreável. | Sim. |
| `unknown` | Não há base suficiente. | Não; a lacuna é preservada. |
| `not_applicable` | A função foi executada e considerada irrelevante para este tipo de unidade. | Somente justificativa de não aplicabilidade. |

`unknown` é informação útil. O índice de lacunas permite que Agenda Cognitiva, recuperação e aprendizado encontrem exatamente o que falta.

## 4. Pipeline cognitivo obrigatório

```mermaid
flowchart TD
    A[Entrada] --> B[Classificação]
    B --> C[Extração das 16 funções]
    C --> D{Validação}
    D -->|inválido| Q[Quarentena ou rejeição]
    D -->|válido| E[Enriquecimento]
    E --> F[Relacionamento com memórias]
    F --> G[Avaliação metacognitiva]
    G --> H[Indexação multidimensional]
    H --> I{Portão de memória}
    I -->|aprovado| J[Armazenamento]
    J --> K[Aprendizado]
    K --> L[Realimentação do Organismo]
    L --> B
```

As etapas são ordenadas e auditáveis:

1. `entry`: captura conteúdo e procedência sem promover verdade.
2. `classification`: determina o tipo de unidade e sua sensibilidade inicial.
3. `dimension_extraction`: executa todos os Engines; lacunas também são resultados.
4. `validation`: verifica contrato, coerência, permissões e limites.
5. `enrichment`: adiciona dados derivados sem apagar os originais.
6. `memory_relationship`: liga ou declara ausência de memórias relacionadas.
7. `metacognitive_evaluation`: calcula confiança, probabilidade, prioridade e alternativas.
8. `indexing`: cria chaves multidimensionais para recuperação.
9. `storage`: persiste atomicamente somente após o portão.
10. `learning`: compara resultado, expectativa, contexto e evidências.
11. `feedback`: atualiza foco, agenda, modelos e futuras execuções.

## 5. Arquitetura de mediação

```mermaid
flowchart LR
    S[Sensores e entradas] --> U[Universal Cognitive Core]
    M[Memória recuperada] --> U
    U --> A[Agentes e lóbulos]
    U --> R[Reasoning Engine]
    U --> P[Planner]
    U --> D[Decision Engine]
    U --> C[Context Engine]
    U --> X[Reflection e Self-Observation]
    A --> U
    R --> U
    P --> U
    D --> U
    X --> U
    U --> G{Memory Admission Gate}
    G --> MEM[Memória indexada]
    MEM --> L[Learning]
    L --> U
```

O núcleo não substitui esses subsistemas. Ele oferece o vocabulário e o contrato compartilhados que impedem cada órgão de construir uma interpretação incompatível.

## 6. Invariantes por subsistema

| Subsistema | Obrigação |
| --- | --- |
| Memória | Recusar escrita sem envelope válido; indexar por todas as funções e por lacunas. |
| Agentes e lóbulos | Consumir o envelope antes de produzir resposta; devolver saída apta a nova mediação. |
| Raciocínio | Separar evidência, causalidade, confiança e probabilidade; produzir alternativas. |
| Planejamento | Registrar propósito, processo, recursos, tempo, escala, obstáculos, prioridade e alternativas. |
| Decisão | Preservar o snapshot completo usado, a opção escolhida, rejeitadas e consequências. |
| Contexto | Recuperar por finalidade e combinação de dimensões, não apenas similaridade textual. |
| Aprendizado | Atualizar valores e confiança das dimensões sem apagar a versão anterior. |
| Consolidação | Mesclar somente unidades compatíveis e preservar divergências por dimensão. |
| Reflexão | Reexecutar Engines sobre resultados e comparar expectativa com realidade. |
| Auto-observação | Detectar Engines ignorados, confiança indevida, alternativas pobres e deriva. |

## 7. Compatibilidade e migração

A adoção é aditiva:

1. Registros legados continuam legíveis e mantêm seus IDs, hashes e procedência.
2. Ao serem recuperados para uso, passam por um `Legacy Cognitive Adapter` que cria envelope e marca valores ausentes como `unknown`.
3. Qualquer nova escrita ou reescrita usa o contrato 1.0.
4. Migrações em lote preservam o artefato original ou seu hash; não fabricam contexto retroativo.
5. Campos anteriores como `confidence`, `evidence`, `context`, `goal` e `risks` permanecem por compatibilidade e são projetados também nas dimensões correspondentes.
6. Mudanças futuras versionam o envelope e oferecem migração explícita; nunca alteram silenciosamente a semântica de uma chave.

## 8. Critérios de conformidade

Uma implementação é conforme quando:

- todos os Engines são executados em toda entrada e saída cognitiva;
- nenhuma dimensão obrigatória é omitida;
- o portão bloqueia persistência incompleta;
- toda conclusão possui confiança explícita e toda previsão possui probabilidade explícita;
- alternativas são registradas antes de decisões relevantes;
- evidência e causalidade permanecem semanticamente distintas;
- índices permitem recuperar por qualquer dimensão e por combinações;
- consolidação, aprendizado e feedback preservam procedência e histórico;
- validações automatizadas demonstram esses invariantes.

## 9. Governança

Alterar a lista, a semântica ou a obrigatoriedade dos Engines é mudança de DNA. Exige decisão arquitetural, análise de compatibilidade, migração, testes e atualização sincronizada deste documento, do schema, da implementação, da ontologia e dos consumidores.

