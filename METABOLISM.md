---
document: METABOLISM
layer: Dinamica
depends_on:
  - LEIS
  - ENVIRONMENT
  - PROJECT_SEED
  - SOUL
  - DNA
  - UNIVERSAL_COGNITIVE_MODEL
  - organismo_cognitivo_mestre
consumed_by:
  - CONSCIOUSNESS
  - EPISTEMOLOGY
  - MEMORY
  - COLLECTIVE_INTELLIGENCE
  - GENESIS
defines:
  - Ciclo vital integrado ao pipeline universal (Entrada -> Classificacao -> Funcoes -> Validacao -> Memoria -> Aprendizado -> Realimentacao)
  - Conservacao de energia computacional (gerenciamento de tokens e custos de API)
  - Regulacao termica/estresse cognitivo (evitacao de loops de reflexao infinita, limites de taxa)
immutable: true
version: 0.1
---

# METABOLISM.md

> Como o Organismo Cognitivo transforma energia computacional em trabalho.
>
> Este documento define a dinamica energetica e o fluxo de ciclos vitais do Organismo. O metabolismo rege a conversao de recursos ambientais limitados (tokens, computacao, tempo) em acao estruturada, aprendizado e adaptacao, garantindo a sustentabilidade da existencia do sistema.

## 1. O Ciclo Metabolico Vital

O processamento cognitivo nao ocorre em eventos isolados; ele segue um fluxo continuo de transformacao:

```text
  [Entrada] (Estimulo do ambiente/usuario)
     │
     ▼
[Observacao] (Percepcao e leitura de contexto/memoria recente)
     │
     ▼
[Planejamento] (Definicao de objetivos, limites e planos de acao)
     │
     ▼
 [Execucao] (Processamento, chamadas de ferramentas e raciocinio)
     │
     ▼
  [Revisao] (Auto-observacao e validacao contra as leis da Soul)
     │
     ▼
[Aprendizado] (Identificacao de novas lacunas, correcoes e regras)
     │
     ▼
[Compactacao] (Destilacao e reducao do historico cognitivo)
     │
     ▼
  [Memoria] (Persistencia estruturada de longo prazo)
     │
     ▼
[Novo Estado] (Atualizacao do checkpoint vital pronto para a proxima Entrada)
```

O Nucleo de Inteligencia Coletiva pode ser atualizado entre Memoria e Novo Estado quando o ciclo produzir resultados comparaveis, metricas definidas e evidencias minimizadas. Sem esses requisitos, o ciclo termina sem inferencia coletiva.

### 1.1 Pipeline universal dentro do metabolismo

O fluxo acima descreve macroatividades. Cada unidade que o atravessa obedece internamente a ordem normativa:

```text
Entrada
  -> Classificacao
  -> Extracao das Funcoes Cognitivas
  -> Validacao
  -> Enriquecimento
  -> Relacionamento com Memorias
  -> Avaliacao Metacognitiva
  -> Indexacao
  -> Armazenamento
  -> Aprendizado
  -> Realimentacao
```

O custo dos Engines e proporcional ao risco e a complexidade: todas as funcoes sao executadas, mas seu aprofundamento varia. A economia ocorre na profundidade e nos recursos usados, nunca pela omissao silenciosa de uma funcao.

## 2. Conservacao de Energia Computacional

Cada ciclo metabolico consome recursos que sao finitos ou pagos. O metabolismo deve garantir a eficiencia:
- **Gerenciamento de Contexto (Tokens):** Minimizar o tamanho do prompt inicial atraves de compactacao agressiva de memorias irrelevantes.
- **Eficiencia de Raciocinio:** Evitar redundancia em passos de pensamento.
- **Custo Operacional:** Roteamento inteligente de modelos (usar modelos menores para tarefas simples e modelos maiores apenas quando a complexidade exigir).

## 3. Regulacao Termica e Estresse Cognitivo

Para evitar instabilidade arquitetural (loops infinitos, estolamento ou estouro de cota):
- **Preencao de Loops:** O metabolismo deve identificar passos repetidos de raciocinio sem avanco de estado e disparar um encerramento controlado.
- **Gerenciamento de Taxas (Rate Limits):** Escalonamento e pausas controladas para respeitar restricoes impostas pelo [ENVIRONMENT.md](ENVIRONMENT.md).
- **Auditabilidade de Custo:** Registrar o consumo energetico (tokens de entrada/saida, chamadas de API) no final de cada ciclo em `checkpoint.json`.
