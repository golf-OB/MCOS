# Arquitetura

## Decisão central

O `Universal Cognitive Core` é uma camada de mediação compartilhada, não um agente monolítico. Sensores, memória recuperada, agentes, raciocínio, planejamento e decisões comunicam-se por `Cognitive Envelope`.

```mermaid
flowchart TB
    I[Entradas internas e externas] --> U[Universal Cognitive Core]
    U --> C[Context Engine]
    C --> A[Agents e Lobes]
    A --> R[Reasoning]
    R --> P[Planner]
    P --> D[Decision Engine]
    D --> O[Saída ou ação autorizada]
    D --> G{Memory Admission Gate}
    G --> M[Memory]
    M --> L[Learning e Consolidation]
    L --> F[Reflection e Self Observation]
    F --> U
```

## Limites

- O Core estrutura e valida; não decide sozinho.
- Epistemologia governa validade do conhecimento; o Evidence Engine fornece sua projeção no envelope.
- Memória persiste experiência; o modelo define o portão e os índices.
- O NIC mantém regularidades agregadas; não converte probabilidade em causalidade.
- Soul e Constituição governam o uso das funções; não são dimensões substituíveis.

O contrato, pipeline e política de compatibilidade estão em `UNIVERSAL_COGNITIVE_MODEL.md`.

