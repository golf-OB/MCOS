# RFC-0001 — Evolução da Ontologia do Organismo Cognitivo

**Status:** Proposta
**Autor:** Arquitetura do Organismo Cognitivo
**Versão:** 0.1
**Objetivo:** Evoluir a ontologia para que ela deixe de ser apenas documentação e se torne um sistema formal, auditável e compilável.

> Atualização de 2026-07-20: o ADR-0003 materializa parte desta proposta por meio do Modelo Cognitivo Universal, do `Cognitive Envelope`, de schemas executáveis e do portão de memória. Esta RFC permanece como histórico e direção evolutiva; conflitos normativos posteriores são resolvidos pelo ADR-0003 e por `UNIVERSAL_COGNITIVE_MODEL.md`.

---

# Motivação

O Organismo Cognitivo já possui uma separação consistente entre:

- LEIS
- ENVIRONMENT
- PROJECT_SEED
- SOUL
- DNA
- MEMORY
- GENESIS

Além disso, já existe validação automática da ontologia e geração do grafo de dependências.

Esta RFC propõe transformar essa infraestrutura em uma linguagem arquitetural formal, capaz de validar, compilar e gerar artefatos automaticamente.

---

# 1. Pipeline Ontológico

Hoje:

```
Markdown
    ↓
Validator
    ↓
Dependency Graph
```

Proposto:

```
Markdown
    ↓
Parser
    ↓
Validator
    ↓
Ontology Compiler
    ↓
Artifact Generator
    ↓
Dependency Graph
```

O grafo passa a ser apenas um dos artefatos derivados da ontologia.

---

# 2. Ontology Compiler

Criar um compilador responsável por transformar a ontologia em um modelo intermediário consistente.

Responsabilidades:

- resolver dependências
- validar precedências
- eliminar ambiguidades
- detectar ciclos
- gerar representação interna única
- servir como fonte para geração de artefatos

---

# 3. Artefatos Derivados

Toda compilação poderá gerar automaticamente:

- dependency_graph.md
- ontology.json
- ontology.yaml
- architecture_index.md
- interfaces.md
- dependency_matrix.csv
- mermaid.mmd
- graphviz.dot

Nenhum destes arquivos será editado manualmente.

Todos serão derivados da ontologia.

---

# 4. Build Cognitivo

Criar um comando único.

```
organismo build
```

Pipeline:

```
Validar Markdown

↓

Validar Ontologia

↓

Validar Dependências

↓

Validar Contratos

↓

Compilar Ontologia

↓

Gerar Artefatos

↓

Atualizar Grafos

↓

Criar Snapshot
```

Todo build gera um estado consistente do organismo.

---

# 5. Validação Semântica

Além da validação estrutural, introduzir validação conceitual.

Exemplos:

```
Neocortex

Neo Cortex

Córtex Executivo
```

Caso representem o mesmo conceito, o compilador deverá sinalizar:

```
Possível sinonímia detectada.

Escolha um nome canônico.
```

Objetivos:

- impedir duplicações
- preservar identidade dos conceitos
- evitar deriva terminológica

---

# 6. IDs Imutáveis

Cada conceito fundamental deverá possuir um identificador permanente.

Exemplo:

```
ORG-0001 Soul

ORG-0002 DNA

ORG-0003 Memory

ORG-0004 Genesis

ORG-0005 Environment
```

Os nomes poderão evoluir.

Os IDs jamais.

Toda referência interna utilizará IDs.

---

# 7. Ontologia Consultável

Após compilada, a ontologia deverá responder perguntas automaticamente.

Exemplos:

- Existem dependências circulares?
- Existem conceitos órfãos?
- Existe alguma camada nunca utilizada?
- Existe alguma referência quebrada?
- Alguma Lei tornou-se impossível de implementar?
- Existem responsabilidades duplicadas?

A ontologia deixa de ser estática e passa a ser consultável.

---

# 8. Nova Camada — EPISTEMOLOGY.md

Adicionar uma nova camada responsável por definir como o Organismo determina que conhece algo.

Perguntas respondidas:

- O que é um fato?
- O que é uma hipótese?
- O que é uma inferência?
- Quando uma informação pode entrar na memória?
- Qual evidência mínima altera a arquitetura?
- Como medir confiança?
- Quando esquecer?
- Quando revisar conhecimento?

Esta camada governa o conhecimento.

Não a memória.

---

# 9. Git Hooks Arquiteturais

Adicionar um hook local de pré-commit.

```
.git/hooks/pre-commit
```

Fluxo:

```
git commit

↓

validate_ontology.py

↓

Se houver erro

↓

Commit cancelado

↓

Se sucesso

↓

Ontology Compiler

↓

Gerar artefatos

↓

Commit autorizado
```

Objetivos:

- impedir commits que violem precedência
- impedir arquivos órfãos
- impedir referências quebradas
- garantir sincronização dos artefatos derivados
- manter o repositório sempre consistente

O desenvolvedor nunca conseguirá versionar uma ontologia inválida.

---

# 10. CI Arquitetural (Proteção Remota)

Garantir que o repositório central recuse qualquer pull request que quebre a integridade da ontologia.

Fluxo:

```
Push / Pull Request

↓

GitHub Actions

↓

validate_ontology.py

↓

Ontology Compiler

↓

Artifact Generator

↓

Se falhar: PR Bloqueado

↓

Se passar: Merge Autorizado
```

Com este fluxo, a integridade é garantida em três níveis complementares:
1. **Durante a Edição:** IDE e linting preventivo.
2. **Antes do Commit:** Git Hook local (`pre-commit`) impedindo salvamento inválido.
3. **Antes do Merge:** CI no GitHub Actions executando validações rigorosas em ambiente limpo.

---

# 11. Evolução Futura

A arquitetura permitirá futuramente:

- geração automática de documentação
- geração automática de diagramas
- APIs derivadas da ontologia
- validação contínua em CI/CD
- integração com IDEs
- inspeção arquitetural em tempo real
- análise de impacto antes de alterações
- suporte a múltiplas implementações mantendo a mesma identidade

---

# Conclusão

O Organismo Cognitivo deixa de ser um conjunto de documentos Markdown e passa a ser uma linguagem formal para descrever organismos computacionais persistentes.

A ontologia torna-se a fonte única da verdade.

Toda implementação passa a ser derivada dela.

Isso reduz inconsistências, preserva identidade arquitetural e permite evolução contínua sem acoplamento a tecnologias específicas.
