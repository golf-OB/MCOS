# Grafo de Ontologias do Organismo Cognitivo

> Grafo gerado automaticamente a partir dos cabeçalhos YAML dos documentos.

```mermaid
flowchart TD
    %% Node styles and definitions
    CHANGELOG["CHANGELOG<br/>(Governanca v0.1)"]
    CONSCIOUSNESS["CONSCIOUSNESS<br/>(Consciencia v0.1)"]
    DNA["DNA<br/>(Ontologia v0.1)"]
    ENVIRONMENT["ENVIRONMENT<br/>(Ambiente v0.1)"]
    EPISTEMOLOGY["EPISTEMOLOGY<br/>(Epistemologia v0.1)"]
    GENESIS["GENESIS<br/>(Implementacao v0.1)"]
    LEIS["LEIS<br/>(Cosmos v0.1)"]
    MEMORY["MEMORY<br/>(Persistencia v0.1)"]
    METABOLISM["METABOLISM<br/>(Dinamica v0.1)"]
    PROJECT_SEED["PROJECT_SEED<br/>(Inicializacao v0.1)"]
    SOUL["SOUL<br/>(Identidade v0.1)"]
    organismo_cognitivo_mestre["organismo_cognitivo_mestre<br/>(Constituicao v0.1)"]

    %% Dependency links
    CONSCIOUSNESS --> EPISTEMOLOGY
    CONSCIOUSNESS --> GENESIS
    CONSCIOUSNESS --> MEMORY
    DNA --> CONSCIOUSNESS
    DNA --> EPISTEMOLOGY
    DNA --> GENESIS
    DNA --> MEMORY
    DNA --> METABOLISM
    DNA --> organismo_cognitivo_mestre
    ENVIRONMENT --> CONSCIOUSNESS
    ENVIRONMENT --> DNA
    ENVIRONMENT --> EPISTEMOLOGY
    ENVIRONMENT --> GENESIS
    ENVIRONMENT --> MEMORY
    ENVIRONMENT --> METABOLISM
    ENVIRONMENT --> PROJECT_SEED
    ENVIRONMENT --> SOUL
    ENVIRONMENT --> organismo_cognitivo_mestre
    EPISTEMOLOGY --> GENESIS
    EPISTEMOLOGY --> MEMORY
    LEIS --> CONSCIOUSNESS
    LEIS --> DNA
    LEIS --> ENVIRONMENT
    LEIS --> EPISTEMOLOGY
    LEIS --> GENESIS
    LEIS --> MEMORY
    LEIS --> METABOLISM
    LEIS --> PROJECT_SEED
    LEIS --> SOUL
    LEIS --> organismo_cognitivo_mestre
    MEMORY --> GENESIS
    METABOLISM --> CONSCIOUSNESS
    METABOLISM --> EPISTEMOLOGY
    METABOLISM --> GENESIS
    METABOLISM --> MEMORY
    PROJECT_SEED --> CONSCIOUSNESS
    PROJECT_SEED --> DNA
    PROJECT_SEED --> EPISTEMOLOGY
    PROJECT_SEED --> GENESIS
    PROJECT_SEED --> MEMORY
    PROJECT_SEED --> METABOLISM
    PROJECT_SEED --> SOUL
    PROJECT_SEED --> organismo_cognitivo_mestre
    SOUL --> CONSCIOUSNESS
    SOUL --> DNA
    SOUL --> EPISTEMOLOGY
    SOUL --> GENESIS
    SOUL --> MEMORY
    SOUL --> METABOLISM
    SOUL --> organismo_cognitivo_mestre
    organismo_cognitivo_mestre --> CONSCIOUSNESS
    organismo_cognitivo_mestre --> EPISTEMOLOGY
    organismo_cognitivo_mestre --> GENESIS
    organismo_cognitivo_mestre --> MEMORY
    organismo_cognitivo_mestre --> METABOLISM

    %% Color classes and styles
    style CHANGELOG fill:#696969,stroke:#fff,stroke-width:2px,color:#fff
    style CONSCIOUSNESS fill:#FFD700,stroke:#fff,stroke-width:2px,color:#fff
    style DNA fill:#228B22,stroke:#fff,stroke-width:2px,color:#fff
    style ENVIRONMENT fill:#1E90FF,stroke:#fff,stroke-width:2px,color:#fff
    style EPISTEMOLOGY fill:#DC143C,stroke:#fff,stroke-width:2px,color:#fff
    style GENESIS fill:#4682B4,stroke:#fff,stroke-width:2px,color:#fff
    style LEIS fill:#4B0082,stroke:#fff,stroke-width:2px,color:#fff
    style MEMORY fill:#8B4513,stroke:#fff,stroke-width:2px,color:#fff
    style METABOLISM fill:#BA55D3,stroke:#fff,stroke-width:2px,color:#fff
    style PROJECT_SEED fill:#20B2AA,stroke:#fff,stroke-width:2px,color:#fff
    style SOUL fill:#FF8C00,stroke:#fff,stroke-width:2px,color:#fff
    style organismo_cognitivo_mestre fill:#CD5C5C,stroke:#fff,stroke-width:2px,color:#fff
```
