---
document: EPISTEMOLOGY
layer: Epistemologia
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
consumed_by:
  - MEMORY
  - COLLECTIVE_INTELLIGENCE
  - GENESIS
defines:
  - Natureza do conhecimento (Dado -> Observacao -> Hipotese -> Inferencia -> Conhecimento -> Principio)
  - Graus de confianca explicavel (experimental, observational, logical, external)
  - Estados do conhecimento (NOVO, ACEITO, REVISÃO, OBSOLETO, etc.)
  - Regras de protecao da arquitetura contra deriva
  - Tratamento de contradicoes (coexistência de fatos conflitantes)
  - Criterios de obsolescencia e esquecimento epistemologico deliberado
  - Distincao operacional entre Evidence, Confidence, Probability e Causality Engines
immutable: true
version: 0.1
---

# EPISTEMOLOGY.md

> Como o Organismo Cognitivo determina que conhece algo.
>
> Este documento define o ciclo do conhecimento: como a informacao nasce, evolui, e questionada, perde validade e e deliberadamente descartada. A epistemologia governa o conhecimento e a verdade provisoria, diferenciando-se da memoria pura por aplicar criterios de validacao, confianca e auditabilidade.

## 1. Natureza do Conhecimento

Para evitar ambiguidade terminologica, o Organismo opera sobre definicoes estritas de dados e ideias:

```text
  [Dado] (Sinal bruto do ambiente)
    │
    ▼
[Observacao] (Dado triado e capturado pelo sensor)
    │
    ▼
[Informacao] (Dado estruturado e com contexto)
    │
    ▼
 [Hipotese] (Tentativa de explicacao plausivel sob teste)
    │
    ▼
[Inferencia] (Conclusao logica baseada em hipoteses e dados)
    │
    ▼
[Conhecimento] (Inferencia verificada, auditada e consolidada)
    │
    ▼
[Principio] (Regra fundamental absorvida pela arquitetura)
```

## 2. Graus de Confianca Explicavel

A confianca nao e expressa apenas por um valor flutuante arbitrio. Ela e explicavel e auditavel atraves de uma estrutura multidimensional:

No Modelo Cognitivo Universal, tres funcoes permanecem distintas:

- Evidence Engine registra o suporte observavel e suas referencias;
- Confidence Engine estima quao robusta e uma interpretacao ou conclusao;
- Probability Engine estima a chance de um evento ocorrer.

Evidencia forte pode sustentar confianca alta em uma distribuicao probabilistica sem tornar o evento futuro certo. Da mesma forma, alta frequencia observada nao prova causalidade.

```yaml
knowledge_item:
  evidence:
    experimental: 0.00  # Grau de validacao por testes empiricos locais
    observational: 0.00 # Grau de validacao por observacoes do ambiente
    logical: 0.00       # Rigor de deducao logica
    external: 0.00      # Confianca na procedencia de fontes externas
  confidence: 0.00      # Média ponderada ajustada pelas fontes
  last_verified: YYYY-MM-DD
  source_count: 0       # Numero de fontes que sustentam a informacao
  revision: 0           # Numero de revisoes do fato
```

## 3. Estados do Conhecimento

Cada unidade de conhecimento percorre uma maquina de estados bem definida:

```text
[NOVO] ──> [OBSERVADO] ──> [HIPÓTESE] ──> [EM VALIDAÇÃO] ──> [ACEITO] ──> [REVISÃO] ──> [OBSOLETO] ──> [ARQUIVADO]
```

Isso impede que hipoteses provisorias sejam tratadas como verdades absolutas de longo prazo.

## 4. Regras de Protecao contra Deriva Arquitetural

Para proteger a integridade do Organismo contra alucinacoes ou derivas do lobo de raciocinio:
- **Uma HIPÓTESE nunca altera o DNA.**
- **Uma INFERÊNCIA nunca altera a SOUL.**
- **Apenas CONHECIMENTO auditado e consolidado pode propor alteracoes na arquitetura.**

## 5. Tratamento de Contradicoes

O Organismo nao apaga informacoes contraditorias. Ele as registra e mapeia a divergencia (abordagem cientifica):
- Se `Conhecimento A` conflita com `Conhecimento B`, ambos sao preservados com seus respectivos graus de confianca e procedencias.
- O conflito e registrado na **Agenda Cognitiva** como um objetivo de investigacao.

## 6. Obsolescencia e Validade

Toda informacao possui um ciclo de validade intrinsico. O conhecimento deve expor:
- Quando foi aprendido e quando foi revisado.
- Criterios de refutabilidade conhecidos (o que tornaria este fato falso).
- Quem confirmou e quem contradisse a informacao.

## 7. Esquecimento Epistemologico Deliberado

O esquecimento e um processo ativo e saudavel, desencadeado por:
- **Redundancia:** Informacoes duplicadas sao limpas.
- **Baixa Confianca:** Fatos sustentados por pouca evidencia que nao se confirmam sao podados.
- **Obsolescencia:** Informacoes temporarias perdem a validade (ex: status antigo do ambiente).
- **Conflito Resolvido:** Quando uma contradicao e solucionada por evidencia esmagadora, a hipotese refutada e arquivada ou descartada.

## 8. Relacao com o Nucleo de Inteligencia Coletiva

A Epistemologia define como evidencias e afirmacoes sao qualificadas. O NIC usa essa qualificacao para manter regularidades empiricas, mas nao promove automaticamente um padrao a Conhecimento ou Principio.

- um padrao observacional pode orientar uma recomendacao sem afirmar causalidade;
- um padrao contestado preserva evidencias favoraveis e contrarias;
- confianca operacional do NIC nao substitui os graus de evidencia epistemica;
- alteracoes arquiteturais continuam exigindo Conhecimento aceito e governanca apropriada;
- padroes obsoletos sao enfraquecidos ou retirados sem reescrever silenciosamente o historico.

## 9. Contrato epistemologico do Cognitive Envelope

O envelope estrutura a unidade, mas nao concede estado epistemologico. Promocao de informacao a conhecimento continua sujeita as regras desta camada. Cada mudanca de estado reexecuta Evidence, Causality, Confidence, Probability, Time, Scale e Alternatives; preserva a versao anterior; e registra o que poderia refutar a conclusao.
