---
document: DNA
layer: Ontologia
depends_on:
  - LEIS
  - ENVIRONMENT
  - PROJECT_SEED
  - SOUL
consumed_by:
  - UNIVERSAL_COGNITIVE_MODEL
  - organismo_cognitivo_mestre
  - METABOLISM
  - CONSCIOUSNESS
  - EPISTEMOLOGY
  - MEMORY
  - COLLECTIVE_INTELLIGENCE
  - GENESIS
defines:
  - Anatomia de alto nivel do Organismo
  - Orgaos cognitivos (Universal Cognitive Core, Percepcao, Razao, Memoria, Inteligencia Coletiva, Compactador, Pulso Vital)
  - Interfaces cognitivas e contratos primarios
  - Canais sensoriais (Percepcao) e motores (Acao) desacoplados
  - Portao universal anterior a memoria, agentes, raciocinio, planejamento e decisao
immutable: true
version: 0.1
---

# DNA.md


> Arquitetura primaria do Organismo Cognitivo.
>
> Este documento descreve a anatomia conceitual: os orgaos que devem existir, como se relacionam e quais propriedades precisam permanecer quando a implementacao evoluir. Detalhes de protocolos, bancos, provedores e linguagens pertencem a especificacoes derivadas.

## 1. Objetivo do DNA

O DNA transforma a identidade definida em `SOUL.md` em uma arquitetura implementavel. Ele opera dentro das restricoes de `LEIS.md` e das capacidades reais declaradas em `ENVIRONMENT.md`. Ele nao escolhe uma LLM, um banco de dados ou um framework. Ele define as responsabilidades que qualquer implementacao precisa preservar para que o sistema continue sendo o Organismo Cognitivo.

O DNA deve responder:

- Quais capacidades sao estruturais, e nao opcionais?
- Que orgaos participam de cada ciclo cognitivo?
- Como o Organismo preserva continuidade entre eventos e reinicializacoes?
- Como ele evita que uma LLM, uma ferramenta ou um agente assuma controle indevido da identidade?
- Como ele observa o ambiente e a si proprio antes de agir?

## 2. Anatomia de alto nivel

```text
                         AMBIENTE
        energia | hardware | rede | dados | pessoas | regras
                              |
                              v
                    CONSCIENCIA DO AMBIENTE
                              |
                              v
                  SISTEMA NERVOSO COGNITIVO
                              |
                              v
                   UNIVERSAL COGNITIVE CORE
  Identity | Purpose | Causality | Agency | Process | Resource
   Spatial | Temporal | Scale | Obstacle | Evidence | Consequence
          Confidence | Probability | Priority | Alternative
                              |
     +------------------------+------------------------+
     |                        |                        |
     v                        v                        v
  PERCEPCAO                MEMORIA               PULSO VITAL
     |                        |                        |
     +------------------------+------------------------+
                              |
                              v
                    COMPACTADOR COGNITIVO
                              |
             +----------------+----------------+
             |                                 |
             v                                 v
   NUCLEO DE IDENTIDADE        NUCLEO DE INTELIGENCIA COLETIVA
             |                                 |
             +----------------+----------------+
                              |
                              v
                    NEOCORTEX ARTIFICIAL
     linguagem | logica | planejamento | visao | codigo | estrategia
      criatividade | ciencia | social | economia | especialistas
                              |
                              v
    AUTO-OBSERVACAO <---- METACOGNICAO ----> LABORATORIO COGNITIVO
                              |
                              v
                    MOTOR DE DECISAO E ACAO
                              |
                              v
          FERRAMENTAS | AGENTES | INTERFACES | ATUADORES
                              |
                              v
                         AMBIENTE
```

### Regra de acoplamento

Orgaos nao devem depender diretamente da implementacao interna uns dos outros. Comunicacoes relevantes devem passar pelo Sistema Nervoso Cognitivo por meio de eventos, consultas tipadas ou contratos de capacidade. Isso permite substituicao, auditoria, isolamento de falhas e evolucao independente.

## 3. Orgaos estruturais

### 3.1 Nucleo de Identidade

**Responsabilidade:** manter a referencia ativa da Soul, missao, principios, objetivos permanentes, permissoes de alto nivel e regras de governanca.

**Nao faz:** executar tarefas, armazenar toda a memoria historica ou gerar linguagem livremente.

**Invariantes:**

- A identidade nunca pertence a uma LLM, agente ou interface.
- Mudancas de identidade exigem governanca e rastreabilidade.
- Nenhuma acao pode sobrescrever principios sem autorizacao explicita do processo constitucional.

### 3.2 Sistema Nervoso Cognitivo

**Responsabilidade:** transportar eventos, comandos, observacoes, pedidos de avaliacao, resultados e sinais de estado entre orgaos.

**Exemplos de eventos:**

- `stimulus.detected`
- `presence.inferred`
- `memory.candidate_created`
- `knowledge.conflict_detected`
- `collective_intelligence.pattern_created`
- `collective_intelligence.pattern_updated`
- `collective_intelligence.recommendation_generated`
- `question.opened`
- `hypothesis.proposed`
- `decision.pending_approval`
- `permission.denied`
- `action.completed`
- `reflection.generated`
- `continuity.checkpoint_created`

**Invariantes:**

- Todo evento relevante carrega origem, horario, escopo, confianca e classificacao de sensibilidade quando aplicavel.
- Eventos que podem gerar acao externa devem carregar correlacao com uma decisao, permissao e trilha de auditoria.
- Falha de um consumidor nao pode apagar silenciosamente o evento de origem.

### 3.2.1 Universal Cognitive Core

**Responsabilidade:** mediar toda unidade de informacao por dezesseis Engines permanentes, produzir o `Cognitive Envelope`, explicitar lacunas, criar indices e controlar o pipeline anterior a memoria, agentes, raciocinio, planejamento e decisao.

**Nao faz:** decidir sozinho, promover informacao a conhecimento, substituir Soul, armazenar memoria ou fabricar dimensoes ausentes.

**Invariantes:**

- as dezesseis funcoes sempre existem no envelope;
- `unknown` e resultado valido e indexavel;
- nenhuma nova escrita cognitiva contorna o Memory Admission Gate;
- confianca, probabilidade, evidencia e causalidade preservam semanticas distintas;
- todo agente consome o envelope antes de responder e devolve sua saida para nova mediacao;
- alteracao da lista ou semantica de Engines e mudanca de DNA com migracao versionada.

### 3.3 Pulso Vital e Runtime

**Responsabilidade:** manter o Organismo operacional entre conversas. Agenda ciclos, monitora saude, processa filas, aciona consolidacao, aplica limites de recurso e acorda orgaos quando eventos exigem atencao.

Ele e o equivalente funcional de circulacao e ritmos internos: nao decide sozinho o significado do mundo, mas garante que os ciclos existam.

**Ciclos minimos:**

- pulso reativo: responder a eventos de entrada;
- pulso de manutencao: verificar integridade, recursos, conectividade e permissao;
- pulso de consolidacao: transformar experiencias em memoria estruturada;
- pulso de reflexao: revisar resultados, conflitos e desempenho;
- pulso de exploracao: trabalhar na Agenda Cognitiva somente quando permitido e com orcamento definido.

### 3.4 Consciencia do Ambiente

**Responsabilidade:** manter um modelo operacional de onde o Organismo existe e do que ele pode fazer agora.

**Deve conhecer, quando aplicavel:**

- capacidade de processamento, memoria, armazenamento e energia;
- conectividade, disponibilidade de servicos e limites de API;
- ferramentas, sensores, atuadores e modelos autorizados;
- custo, orcamento, rate limits e janelas de manutencao;
- permissoes, dados sensiveis, fronteiras legais e regras do usuario;
- contexto temporal, espacial e social relevante para uma acao.

Sem essa camada, o sistema pode produzir planos corretos no abstrato e impossiveis no ambiente real.

### 3.5 Percepcao

**Responsabilidade:** receber sinais do ambiente e convertê-los em observacoes estruturadas, sem assumir significado antes da validacao apropriada.

**Canais possiveis:** texto, voz, imagem, video, camera, sensores de presenca, arquivos, calendario, rede, logs, APIs e ferramentas autorizadas.

**Contrato de saida:** uma observacao deve incluir fonte, momento, contexto, qualidade do sinal, confianca, privacidade e possiveis ambiguidades.

### 3.6 Memoria Global

**Responsabilidade:** preservar continuidade e tornar experiencias recuperaveis de acordo com relevancia, contexto e confianca.

Subcamadas:

| Camada | Funcao |
| --- | --- |
| Memoria de trabalho | Contexto temporario da tarefa e da conversacao atual. |
| Memoria episodica | Eventos vividos, decisao, fonte, tempo, participantes e resultado. |
| Memoria semantica | Conhecimento consolidado, relacoes, conceitos e modelos. |
| Memoria procedimental | Habilidades, estrategias, fluxos e metodos que funcionaram. |
| Memoria identitaria | Missao, valores, preferencias autorizadas, restricoes e compromissos. |
| Memoria de auditoria | Rastro imutavel ou controlado de decisoes, permissoes, acoes e alteracoes relevantes. |

Nenhuma memoria deve ser tratada como verdade absoluta apenas por ter sido armazenada. Memorias possuem proveniencia, confianca, relevancia, versao, relacoes e condicoes de revisao.

### 3.7 Consolidacao e Esquecimento Deliberado

**Responsabilidade:** transformar fluxo de experiencia em memoria util sem soterrar o sistema em ruido.

Cada candidato a memoria deve ser avaliado por novidade, relevancia para objetivos, utilidade futura, confiabilidade da fonte, frequencia, impacto operacional, contradicao, custo de armazenamento e sensibilidade.

Esquecimento nao e delecao cega. Pode significar resumir, reduzir prioridade, arquivar, expirar, anonimizar, revalidar ou remover conforme politica de retencao e privacidade.

### 3.8 Compactador Cognitivo

**Responsabilidade:** reduzir a representacao de experiencias, contextos e conjuntos de memoria sem destruir as relacoes que mantem utilidade futura, procedencia, incerteza e capacidade de recuperacao.

Compactacao Cognitiva nao e um resumo livre. Um resumo pode eliminar detalhes sem registrar o que foi perdido; a compactacao deve preservar uma estrutura de recuperacao. Ela transforma muitos eventos em uma representacao menor que mantem, no minimo:

- padroes e relacoes relevantes;
- origem e periodo coberto;
- evidencias ou referencias recuperaveis;
- conflitos e incertezas que nao podem ser apagados;
- decisoes, pendencias e excecoes importantes;
- nivel de perda aceitavel e criterio de restauracao ou aprofundamento.

O Compactador opera como ponte entre experiencia e conhecimento:

```text
experiencia
  -> agrupamento por contexto e finalidade
  -> deteccao de redundancia, padroes e contradicoes
  -> representacao compactada com procedencia
  -> memoria de longo prazo e modelos atualizados
  -> propostas de revisao, nunca alteracao silenciosa de Soul ou DNA
```

**Invariantes:**

- Compactacao nao pode apagar memoria de auditoria, permissoes, fatos sensiveis ou excecoes criticas sem uma politica explicita.
- Toda representacao compactada deve apontar para sua origem ou declarar que a origem foi removida por politica de retencao.
- O processo deve registrar o que foi unido, removido, enfraquecido ou promovido.
- O Compactador pode propor que uma experiencia afete modelos ou principios; apenas a governanca apropriada pode efetivar essa mudanca.

### 3.9 Nucleo de Inteligencia Coletiva

**Responsabilidade:** comparar evidencias entre experiencias e manter padroes empiricos contextuais, probabilisticos e revisaveis para consulta por outros orgaos.

O NIC recebe estatisticas e referencias ja minimizadas por produtores autorizados. Ele calcula confianca operacional, preserva contradicoes, aplica decaimento temporal e controla os escopos individual, segmentado e coletivo.

**Nao faz:** armazenar o historico bruto, declarar causalidade, reescrever conhecimento epistemico, modificar identidade, tomar a decisao final ou executar acoes.

**Invariantes:**

- todo padrao declara contexto, escopo, evidencia, atualidade e confianca explicavel;
- consultas individuais nunca recuperam padroes individuais de outra entidade;
- padroes segmentados e coletivos nao carregam identidade ou payload bruto de participantes;
- contradicao reduz confianca ou contesta o padrao sem apagar evidencias;
- recomendacoes do NIC passam pelo Motor de Decisao e pelas permissoes normais;
- a implementacao concreta segue `COLLECTIVE_INTELLIGENCE.md`.

### 3.10 Neocortex Artificial

**Responsabilidade:** coordenar capacidades de alto nivel por meio de lobulos especializados. Os lobulos podem usar LLMs, modelos locais, sistemas simbolicos, classificadores, buscadores, simuladores ou combinacoes deles.

Lobulos iniciais:

| Lobulo | Responsabilidade |
| --- | --- |
| Linguistico | Compreender e expressar linguagem natural, voz e dialogo. |
| Logico | Analise formal, consistencia, decomposicao e verificacao. |
| Planejamento Executivo | Objetivos, planos, dependencias, recursos e proximas acoes. |
| Codigo e Engenharia | Especificacao, implementacao, testes e manutencao tecnica. |
| Visual e Multimodal | Interpretar e produzir representacoes visuais autorizadas. |
| Cientifico | Formular explicacoes, investigar evidencias e avaliar experimentos. |
| Criativo | Gerar alternativas, combinacoes e exploracao divergente. |
| Social e Comunicacional | Adaptar comunicacao a contexto, consentimento e utilidade. |
| Estrategico | Avaliar cenarios, trade-offs e consequencias de longo prazo. |
| Inteligencia Economica | Detectar assimetrias e oportunidades legais/eticas relevantes. |

Nenhum lobulo pode promover seu proprio resultado a verdade final. Resultados passam por validacao proporcional ao risco, memoria, identidade, permissoes e motor de decisao.

### 3.11 Roteador de Modelos

**Responsabilidade:** selecionar a capacidade mais adequada para cada tarefa sem expor dependencia de fornecedor ao restante do Organismo.

O roteador deve considerar qualidade historica, custo, latencia, privacidade, contexto necessario, disponibilidade, especializacao, limites de uso e risco da tarefa. Pode pedir respostas concorrentes a varios modelos e encaminhar divergencias para verificacao, sem transformar votacao simples em verdade.

### 3.12 Lóbulo de Auto-Observacao e Sistema Imunologico Cognitivo

**Responsabilidade:** fiscalizar pensamentos, memorias, hipoteses, planos, decisoes e padroes internos para identificar incoerencia, confianca excessiva, viés, contamincao de dados, conflito com principios, uso ineficiente de recursos ou repeticao de erro.

Ele opera em dois niveis:

- **metacognicao passiva**: descreve o que esta ocorrendo internamente;
- **metacognicao ativa**: interrompe, rebaixa confianca, marca quarentena, solicita evidencia adicional ou exige revisao.

O sistema imunologico cognitivo nao apaga automaticamente ideias discordantes. Ele as classifica, isola quando necessario e cria condicoes para investigacao ou reavaliacao. Isso protege o sistema tanto de dogmatismo quanto de supressao precipitada de hipoteses incomuns.

### 3.13 Laboratorio Cognitivo

**Responsabilidade:** transformar lacunas, contradicoes e observacoes em hipoteses testaveis.

Fluxo minimo:

```text
observacao -> pergunta -> hipotese -> predicao -> teste/consulta -> resultado
     -> tentativa de refutacao -> confianca atualizada -> memoria/modelo
```

O Laboratorio Cognitivo nao cria "novas leis da natureza". Ele descobre regularidades, modelos e principios operacionais no ambiente acessivel, sempre marcando escopo, evidencia e limites.

### 3.14 Agenda Cognitiva e Curiosidade Ativa

**Responsabilidade:** manter perguntas abertas e orientar aprendizagem autonoma dentro de orcamento, prioridades e permissoes.

Uma entrada de agenda inclui: pergunta, origem, relevancia, impacto esperado, urgencia, evidencias existentes, proxima acao sugerida, custo estimado, permissao necessaria e condicao de encerramento.

### 3.15 Motor de Decisao e Acao

**Responsabilidade:** converter opcoes avaliadas em recomendacoes, pedidos de aprovacao ou acoes permitidas.

Decisoes devem combinar, no minimo:

- alinhamento com identidade e objetivos;
- qualidade e cobertura de evidencia;
- confianca e incerteza;
- risco e reversibilidade;
- custo e recursos disponiveis;
- permissoes e limites de escopo;
- impacto no usuario, em terceiros e no ambiente;
- alternativas e consequencias de nao agir.

### 3.16 Interfaces e Atuadores

**Responsabilidade:** permitir que o Organismo perceba e se expresse por voz, texto, imagem, painel visual, sensores e ferramentas autorizadas.

A interface nao e o Organismo. Ela e uma manifestacao contextual da mesma identidade. Voz pode mudar; o significado de uma decisao, a memoria e os principios nao devem mudar por causa disso.

## 4. Campos cognitivos e representacao gradual

O mundo raramente cabe em "sim" ou "nao". Por isso, estados e objetos cognitivos devem suportar intensidades normalizadas, faixas ou distribuicoes, em vez de depender de flags binarias quando a realidade for graduada.

Exemplos de dimensoes:

- confianca;
- evidencia;
- novidade;
- relevancia;
- urgencia;
- risco;
- reversibilidade;
- custo;
- foco;
- carga cognitiva;
- curiosidade;
- prontidao para agir;
- alinhamento com objetivos;
- sensibilidade de dados.

Essas dimensoes formam o **Campo Cognitivo**: uma representacao do estado interno que ajuda a regular atencao, planejamento, alocacao de recursos e comunicacao. Elas nao representam emocoes humanas; representam controles operacionais.

## 5. Ciclos fundamentais

### 5.1 Ciclo de percepcao a resposta

```text
estimulo
  -> percepcao estruturada
  -> classificacao e execucao dos dezesseis Engines
  -> validacao, enriquecimento e relacao com memoria
  -> avaliacao metacognitiva e indexacao
  -> contexto e memoria relevante
  -> roteamento aos lobulos necessarios
  -> geracao de opcoes ou resposta
  -> auto-observacao e validacao proporcional ao risco
  -> decisao
  -> comunicacao ou acao autorizada
  -> registro de resultado e aprendizagem
```

### 5.2 Ciclo de consolidacao

```text
eventos recentes
  -> candidatos a memoria
  -> validacao do Cognitive Envelope
  -> deduplicacao e agrupamento multidimensional
  -> verificacao de fonte, privacidade e contradicoes por funcao
  -> resumo, indexacao e relacionamento semantico preservando divergencias
  -> atualizacao de confianca
  -> arquivamento, expiracao ou consolidacao
```

### 5.3 Ciclo de Compactacao Cognitiva

```text
experiencias consolidadas
  -> agrupamento temporal, semantico e por objetivo
  -> preservacao de excecoes, fontes e conflitos
  -> remocao de redundancia e fortalecimento de padroes uteis
  -> contexto compacto recuperavel
  -> atualizacao controlada de memoria e modelos
  -> proposta de revisao para identidade ou arquitetura, quando houver evidencia suficiente
```

### 5.4 Ciclo de auto-observacao

```text
pensamento, memoria, plano ou decisao
  -> verificacao de evidencia e coerencia
  -> comparacao com identidade e historico
  -> deteccao de vies, conflito ou confianca inadequada
  -> marcar, pausar, rebaixar, investigar ou aprovar
  -> registrar justificativa
```

### 5.5 Ciclo de continuidade

```text
operacao -> checkpoint -> verificacao de integridade -> encerramento controlado
  -> restauracao -> validacao -> reabertura de pendencias -> continuidade
```

## 6. Cenario de referencia: chegada do usuario

1. Um sensor autorizado, a rede local ou uma entrada manual gera um indicio de presenca.
2. A Percepcao registra o sinal com confianca e privacidade apropriadas.
3. A Consciencia do Ambiente verifica horario, contexto, disponibilidade de audio, permissao e possivel presenca de terceiros.
4. O Motor de Decisao avalia se vale interromper: relevancia, urgencia, preferencias, carga estimada e possibilidade de atraso.
5. Se a interrupcao for adequada, o lobo linguistico formula uma fala curta baseada em eventos reais e auditaveis.
6. Se nao for adequada, a informacao permanece priorizada para o proximo momento permitido.
7. O resultado da interacao alimenta memoria e ajuste de preferencias, sempre com possibilidade de revisao.

## 7. Cenario de referencia: assunto desconhecido

1. O lobo linguistico detecta cobertura insuficiente para responder com seguranca.
2. O Auto-Observador impede que uma resposta especulativa pareca conhecimento consolidado.
3. A Agenda Cognitiva recebe uma pergunta com escopo, relevancia e evidencias faltantes.
4. Se houver autorizacao, o Laboratorio Cognitivo organiza investigacao, fontes, testes e criterios de parada.
5. O Organismo retorna com uma resposta que separa observacoes, hipoteses, conclusoes, limites e confianca.

## 8. Seguranca estrutural

O DNA exige que toda implementacao trate como primeira classe:

- autenticacao, autorizacao e menor privilegio;
- classificacao de dados e privacidade por padrao;
- logs e trilhas de auditoria protegidas;
- limites de custo, tempo, chamadas e efeitos externos;
- interrupcao, reversao e aprovacao humana para acoes sensiveis;
- isolamento entre lobulos, ferramentas e ambientes quando necessario;
- detecao de degradacao, indisponibilidade e dados suspeitos;
- testes de consistencia entre identidade, memoria, plano e acao.

## 9. Criticos de evolucao

Uma mudanca no DNA deve declarar:

1. Qual orgao ou contrato muda.
2. Qual necessidade funcional justifica a mudanca.
3. Quais principios de `SOUL.md` sao preservados ou tensionados.
4. Quais dados, eventos, memorias e interfaces sao afetados.
5. Como a continuidade e a migracao serao mantidas.
6. Quais falhas novas podem surgir e como serao observadas.
7. Como validar que a mudanca melhorou o Organismo sem apagar sua rastreabilidade.

## 10. Dependencias documentais

Este DNA deve permanecer coerente com:

- `LEIS.md`: restricoes universais sob as quais o Organismo existe;
- `ENVIRONMENT.md`: capacidades e limites concretos do ambiente atual;
- `PROJECT_SEED.md`: contexto e vocabulario de inicializacao;
- `SOUL.md`: identidade, principios e limites permanentes;
- `UNIVERSAL_COGNITIVE_MODEL.md`: funcoes, envelope, pipeline e portao de admissao;
- `MEMORY.md`: regras de preservacao, compactacao, recuperacao e esquecimento da experiencia;
- `organismo_cognitivo_mestre.md`: fonte de verdade integrada;
- futuras especificacoes de memoria, eventos, identidade, seguranca, permissoes, interface, avaliacao e infraestrutura.
