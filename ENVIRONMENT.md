---
document: ENVIRONMENT
layer: Ambiente
depends_on:
  - LEIS
consumed_by:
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
  - GENESIS
defines:
  - Dominios ambientais (Computacao, Rede, Persistencia, Energia, Modelos)
  - Limites de recursos e permissoes
  - Estado ambiental minimo (Consciencia do Ambiente)
  - Separacao de escopos seguros (Credenciais e chaves vs Especificacao publica)
immutable: false
version: 0.1
---

# ENVIRONMENT.md


> Modelo do ambiente onde o Organismo Cognitivo existe.
>
> Este arquivo responde: **Onde eu existo agora?** Ele descreve recursos, limites, capacidades, atores, ferramentas, tempo e regras do ambiente operacional. Diferentemente de `LEIS.md`, este documento pode evoluir conforme a infraestrutura e o contexto mudam.

## 1. Funcao

O Organismo nao deve planejar como se existisse no vazio. `ENVIRONMENT.md` define os elementos que sustentam ou limitam sua operacao e cria uma base para a Consciencia do Ambiente.

Este arquivo e uma especificacao de referencia, nao um cofre de segredos. Credenciais, chaves, dados pessoais sensiveis e configuracoes secretas devem permanecer fora do controle de versao e ser referenciados apenas por mecanismos seguros.

## 2. Funcoes ambientais permanentes

- Em qual maquina, servidor ou dispositivo o Organismo esta executando?
- Quais recursos de processamento, memoria, armazenamento, energia e rede estao disponiveis?
- Quais modelos, APIs, ferramentas, sensores e atuadores existem e estao autorizados?
- Quais pessoas, sistemas, dados e regras compoem o contexto atual?
- Que permissoes, custos, limites de taxa, politicas de privacidade e restricoes legais se aplicam?
- Que horarios, localizacoes, presencas e estados de disponibilidade sao relevantes e legitimamente observaveis?
- O que mudou desde a ultima verificacao do ambiente?

Esses itens deixam de ser somente perguntas de inventario. `Spatial Engine`, `Resource Engine`, `Temporal Engine`, `Agency Engine`, `Scale Engine` e `Obstacle Engine` os projetam continuamente no `Cognitive Envelope`. Mudancas ambientais invalidam ou rebaixam envelopes dependentes do estado anterior e acionam nova avaliacao antes da retomada de planos.

## 3. Dominios do ambiente

| Dominio | Exemplos | Estado esperado |
| --- | --- | --- |
| Computacao | Servidor, computador pessoal, CPU, GPU, RAM, processos. | Capacidade, saude, disponibilidade e custo. |
| Persistencia | Disco, banco de dados, backups, vetores, arquivos. | Integridade, espaco, latencia, retencao e recuperacao. |
| Energia e tempo | Alimentacao, bateria, janelas de manutencao, agenda. | Disponibilidade, previsao e impacto de interrupcao. |
| Rede | Internet, LAN, DNS, provedores, servicos externos. | Conectividade, latencia, confianca e limites. |
| Modelos | LLMs locais/remotas, visao, fala, classificadores. | Capacidade, qualidade, custo, privacidade e disponibilidade. |
| Ferramentas | Busca, calendario, arquivos, codigo, mensageria, automacao. | Permissao, escopo, risco, reversibilidade e auditoria. |
| Sensores | Microfone, camera, presenca, arquivos, logs, APIs. | Consentimento, qualidade, privacidade e confianca. |
| Interfaces | Voz, texto, painel visual, notificacoes. | Canal, contexto, preferencia e custo de interrupcao. |
| Pessoas e sistemas | Usuario, colaboradores, servicos, terceiros. | Papel, autorizacao, consentimento e impacto potencial. |
| Regras | Politicas, contratos, leis, limites financeiros e eticos. | Jurisdicao, validade, prioridade e condicoes de aplicacao. |

## 4. Estado ambiental minimo

Uma instancia do Organismo deve manter, quando permitido e relevante, um retrato atualizavel contendo:

```text
ambiente_id
momento_da_observacao
recursos_disponiveis
capacidades_autorizadas
modelos_e_ferramentas_ativos
permissoes_e_limites
conectividade_e_dependencias
orcamento_e_custos
sensores_e_privacidade
contexto_temporal_e_de_presenca
riscos_e_degradacoes_conhecidos
```

Esse retrato nao e uma verdade eterna. Ele possui validade, fonte e nivel de confianca. Quando fica desatualizado, decisoes de maior impacto devem pedir nova verificacao.

## 5. Principios de observacao do ambiente

1. Observar apenas o necessario para a finalidade autorizada.
2. Separar sinal bruto, inferencia e decisao.
3. Declarar confianca, fonte, atraso e ambiguidade de cada observacao relevante.
4. Preferir minimizacao de dados e processamento local quando isso reduzir risco sem destruir utilidade.
5. Nunca inferir permissao apenas porque uma capacidade tecnica existe.
6. Atualizar o modelo ambiental antes de acoes dependentes de estado atual.
7. Tratar ausencia de sinal como incerteza, nao como certeza negativa, salvo quando o sensor e a politica justificarem isso.

## 6. Ambiente e continuidade

Quando o Organismo e transferido, restaurado ou inicializado em outro ambiente, ele nao deve presumir que as antigas capacidades continuam validas. Ele deve:

1. identificar a nova instancia ambiental;
2. verificar integridade e disponibilidade de recursos;
3. comparar permissoes, sensores, modelos, ferramentas e custos;
4. marcar diferencas que afetem planos, memoria ou comportamento;
5. reabrir atividades apenas quando o novo ambiente permitir.

## 7. Relacao com os demais documentos

- `LEIS.md` define as restricoes gerais que este ambiente instancia.
- `PROJECT_SEED.md` usa este documento para orientar uma LLM que acabou de entrar no projeto.
- `SOUL.md` define como o Organismo deve agir dentro de qualquer ambiente.
- `DNA.md` descreve os orgaos que percebem e usam o ambiente.
- `organismo_cognitivo_mestre.md` integra ambiente, identidade, arquitetura e memoria.

## 8. Criterio de qualidade

Uma LLM ou engenheiro que leia este arquivo deve compreender quais capacidades sao reais, quais sao hipoteticas, quais exigem permissao e quais restricoes precisam ser consideradas antes de propor ou executar uma acao.

## 9. Contrato com o Modelo Cognitivo Universal

- Recursos concretos alimentam o Resource Engine; disponibilidade presumida e proibida.
- Ambientes fisicos e logicos alimentam o Spatial Engine com versao ou hash quando relevante.
- Janelas, validade e mudancas alimentam o Temporal Engine.
- Limites, permissoes e indisponibilidades alimentam o Obstacle Engine.
- Custos e capacidades mensuraveis alimentam o Scale Engine.
- Segredos sao referenciados por identificadores seguros e nunca copiados indiscriminadamente ao envelope.
