---
document: COLLECTIVE_INTELLIGENCE
layer: Aprendizagem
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
consumed_by:
  - GENESIS
defines:
  - Representacao de padroes empiricos derivados de experiencias
  - Escopos individual, segmentado e coletivo com isolamento de dados
  - Ciclo de confianca, contradicao, obsolescencia e recomendacao
  - Contrato entre memoria, epistemologia, aprendizado e decisao
  - Projecao de padroes empiricos nas dezesseis funcoes cognitivas
immutable: true
version: 0.1
---

# COLLECTIVE_INTELLIGENCE.md

> Especificacao do Nucleo de Inteligencia Coletiva (NIC).
>
> Este arquivo define como o Organismo transforma resultados repetidos em padroes probabilisticos, revisaveis e utilizaveis por outros orgaos. O NIC nao substitui memoria, epistemologia, experimentacao ou decisao.

## 1. Funcao cognitiva permanente

> Manter o que tende a funcionar, para quais agentes, em qual contexto, com que efeito, escala, evidencia, probabilidade e confianca.

A memoria preserva experiencias e fatos contextualizados. A epistemologia governa a qualidade das afirmacoes. O NIC compara evidencias entre experiencias e mantem regularidades operacionais. O Motor de Decisao decide se e como uma regularidade deve influenciar uma recomendacao ou acao.

```text
Memoria:                  o que aconteceu?
Epistemologia:            o que esta sustentado pelas evidencias?
Inteligencia Coletiva:    o que tende a acontecer em contextos comparaveis?
Motor de Decisao:         o que convem fazer agora?
```

## 2. Unidade fundamental: padrao empirico

Um padrao e uma hipotese operacional agregada. Ele deve declarar:

- afirmacao curta e metrica observada;
- contexto e escopo de aplicacao;
- direcao e magnitude do efeito, quando mensuraveis;
- referencias opacas para evidencias de origem;
- tamanho e diversidade da amostra;
- evidencias favoraveis e contraditorias;
- confianca calculada e seus componentes;
- estado, periodo, atualidade e criterio de revisao;
- politica de privacidade e agregacao.

Persistencia nao transforma um padrao em causalidade. Correlacoes observacionais permanecem correlacoes ate que um desenho experimental e a Epistemologia sustentem uma conclusao causal.

## 3. Escopos de aprendizado

| Escopo | Uso | Regra de isolamento |
| --- | --- | --- |
| Individual | Aprender o que funciona para uma entidade especifica. | Visivel apenas no contexto autorizado da mesma entidade. |
| Segmentado | Aprender regularidades de um nicho, regiao, canal ou perfil. | Somente dados agregados e anonimizados de uma coorte minima. |
| Coletivo | Aprender regularidades gerais do Organismo. | Nunca reter ou expor identidade, payload bruto ou segredo de participantes. |

Padroes segmentados e coletivos exigem agregacao anonimizada de pelo menos tres contribuidores no MVP. Esse limite e um piso tecnico, nao uma garantia universal de anonimato; contextos sensiveis podem exigir coortes maiores, privacidade diferencial ou a proibicao completa de agregacao.

O nivel coletivo nao tem permissao retroativa para consultar dados privados. Somente recebe estatisticas e referencias ja minimizadas pelo produtor autorizado.

Referencias de evidencia usam UUIDs v4 ou identificadores `ref:sha256` opacos. O produtor deve gerar o hash com namespace ou segredo adequado quando o dominio de valores puder ser enumerado; o formato sozinho nao torna um identificador previsivel anonimo.

## 4. Ciclo do padrao

```text
resultados e metricas
  -> candidato a padrao
  -> validacao estrutural e de privacidade
  -> calculo explicavel de confianca
  -> candidato | ativo | contestado | obsoleto | retirado
  -> recuperacao contextual
  -> recomendacao ao Motor de Decisao
  -> novo resultado
  -> reforco, contradicao, segmentacao ou enfraquecimento
```

Estados:

- `candidate`: evidencia ainda insuficiente para orientar recomendacoes;
- `active`: confianca operacional e atualidade atingiram o limiar declarado;
- `contested`: contradicoes relevantes impedem uso direto;
- `stale`: o padrao perdeu atualidade e exige nova observacao;
- `retired`: o padrao foi retirado por politica, invalidacao ou substituicao.

## 5. Confianca operacional explicavel

A confianca do MVP combina qualidade declarada da evidencia, suporte amostral, diversidade de fontes, atualidade e concordancia entre evidencias. O resultado e um indice operacional entre `0.0` e `1.0`, nao um valor-p nem prova causal.

Todo registro deve preservar os componentes usados no calculo. Um limiar de `0.70` permite que um padrao atual seja classificado como ativo. Evidencia contraditoria reduz a concordancia; envelhecimento reduz a atualidade; nenhuma dessas mudancas apaga o historico.

Limiar, pesos e meia-vida sao parametros versionados. Alteracoes futuras devem ser avaliadas contra dados historicos para evitar inflacao silenciosa de confianca.

## 6. Recuperacao e recomendacao

O NIC somente retorna padroes que simultaneamente:

1. estejam ativos e acima do limiar solicitado;
2. sejam compativeis com o contexto consultado;
3. sejam visiveis para o escopo de acesso atual;
4. nao estejam obsoletos, retirados ou contestados;
5. preservem a procedencia suficiente para auditoria.

Uma consulta individual pode combinar o padrao da propria entidade, padroes dos segmentos aos quais ela pertence e padroes coletivos. Ela nunca pode recuperar padroes individuais de outra entidade.

O retorno do NIC e uma recomendacao evidencial. O Motor de Decisao continua responsavel por objetivo, custo, risco, permissao, reversibilidade e escolha final.

## 7. Eventos e observabilidade

Eventos minimos:

- `collective_intelligence.pattern_created`;
- `collective_intelligence.pattern_updated`;
- `collective_intelligence.recommendation_generated`;
- `collective_intelligence.pattern_rejected`;
- `collective_intelligence.pattern_stale`.

Eventos publicos do Sistema Nervoso carregam identificador do padrao, escopo, estado e confianca. Eles nao carregam identificador individual, lista de participantes ou evidencias brutas.

Indicadores de saude:

- proporcao de padroes ativos posteriormente contraditos;
- calibracao entre confianca prevista e resultado observado;
- idade e cobertura dos padroes ativos;
- diversidade de fontes por padrao;
- taxa de recomendacoes sem resultado mensurado;
- incidentes de isolamento ou privacidade, cujo valor esperado e zero;
- ganho real em metricas de decisao comparado a uma linha de base.

## 8. Invariantes

1. O NIC nao armazena fatos brutos apenas para aumentar volume.
2. Nenhum padrao e universal sem declarar escopo, contexto e excecoes.
3. Nenhum dado individual pode aparecer em padrao segmentado ou coletivo.
4. Padroes contraditorios coexistem ate que a Epistemologia sustente revisao ou retirada.
5. Confianca decai com o tempo e aumenta somente por evidencia rastreavel.
6. Uma recomendacao sempre pode apontar para o padrao e o metodo de confianca usados.
7. O NIC nao modifica Soul, DNA ou Leis e nao executa acoes externas.
8. Ausencia de evidencia nao deve ser convertida em evidencia de ausencia.

## 9. Limites do MVP

A primeira implementacao registra, consolida, consulta e reavalia padroes fornecidos por produtores autorizados. Ela nao descobre correlacoes automaticamente, nao executa testes A/B, nao infere causalidade e nao treina modelos. Essas capacidades so devem entrar quando existirem volume, metricas, controles de vies e criterios de avaliacao suficientes.

## 10. Relacoes documentais

- `DNA.md` define o NIC como orgao estrutural desacoplado.
- `EPISTEMOLOGY.md` governa a validade das evidencias e afirmacoes.
- `MEMORY.md` preserva as experiencias e referencias que originam padroes.
- `organismo_cognitivo_mestre.md` integra o NIC ao ciclo cognitivo completo.
- `GENESIS.md` define o contrato e a persistencia local do MVP.
- `RFC-0002_NUCLEO_INTELIGENCIA_COLETIVA.md` registra a decisao e seus trade-offs.

## 11. Projecao no Modelo Cognitivo Universal

Todo padrao recebe envelope proprio. Identity representa a afirmacao e metrica; Agency e Space limitam escopo e contexto; Scale representa amostra e magnitude; Evidence referencia observacoes opacas; Causality permanece desconhecida salvo desenho que a sustente; Probability e Confidence sao recalculadas; Obstacles registra confundimento, decaimento e incompatibilidade de escopo; Alternative preserva ignorar, investigar ou usar escopo mais especifico.

Recomendacao do NIC nunca contorna o Decision Engine nem o portao de memoria.
