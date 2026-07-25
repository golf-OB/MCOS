# RFC-0002 - Nucleo de Inteligencia Coletiva

**Status:** Aceita  
**Data:** 2026-07-20  
**Responsavel:** Arquitetura do Organismo Cognitivo  
**Objetivo:** Separar memoria factual de aprendizado probabilistico agregado.

## Contexto

O Organismo ja preserva episodios, conhecimento e compactacoes, mas nao possui um orgao com responsabilidade exclusiva por comparar resultados entre experiencias e disponibilizar padroes contextuais ao Motor de Decisao. Manter essa funcao dentro da memoria misturaria fatos de origem com generalizacoes; mante-la apenas na Epistemologia misturaria validacao de conhecimento com recuperacao operacional de regularidades.

## Opcoes avaliadas

| Opcao | Beneficio | Custo |
| --- | --- | --- |
| Tratar padroes como memoria semantica | Menos componentes. | Confunde experiencia, conhecimento e aprendizado agregado. |
| Incorporar o mecanismo a Epistemologia | Reutiliza confianca e estados existentes. | Aumenta responsabilidade da camada e dificulta consultas operacionais. |
| Criar o NIC como orgao proprio | Fronteira clara, evolucao independente e politicas especificas de privacidade. | Novo contrato, persistencia e integracao ontologica. |

## Decisao

Criar o Nucleo de Inteligencia Coletiva como orgao estrutural e camada documental `Aprendizagem`, posicionado depois de `EPISTEMOLOGY` e `MEMORY` e antes de `GENESIS`.

O MVP sera uma vertical executavel e deterministica:

- contrato JSON para padroes;
- persistencia local atomica e versionada;
- criacao e atualizacao por chave semantica;
- confianca operacional explicavel;
- consulta contextual com isolamento de escopo;
- eventos auditaveis sem identificadores privados;
- testes de integridade, privacidade e continuidade.

O MVP nao fara descoberta estatistica automatica nem afirmara causalidade.

## Escopos escolhidos

O contrato nasce com escopos individual, segmentado e coletivo. Padroes individuais exigem uma entidade de acesso correspondente. Padroes segmentados e coletivos exigem agregacao anonimizada e coorte minima. Dados brutos permanecem na origem autorizada; o NIC recebe apenas referencias opacas e estatisticas minimizadas.

## Trade-offs aceitos

- JSON local limita volume e concorrencia, mas preserva simplicidade e auditabilidade no Genesis.
- O indice de confianca nao substitui inferencia estatistica formal, mas torna o comportamento deterministico e testavel.
- A coorte minima de tres participantes reduz exposicao trivial, mas nao basta para todos os dominios sensiveis.
- A entrada inicial depende de produtores autorizados; deteccao automatica fica adiada ate haver dados e avaliacao adequados.

## Consequencias

Positivas:

- memoria deixa de carregar a responsabilidade ambigua de recomendar;
- padroes passam a ter escopo, atualidade, contradicoes e proveniencia;
- o Motor de Decisao ganha sinais empiricos reutilizaveis;
- comparacao de LLMs, campanhas, nichos e estrategias usa o mesmo contrato.

Riscos e mitigacoes:

- correlacao tratada como causalidade: rotulagem explicita e governanca epistemica;
- vazamento entre clientes: filtro de acesso, minimizacao e testes negativos;
- padroes envelhecidos: componente de atualidade e estado `stale`;
- confianca inflada: componentes persistidos, limiar versionado e evidencia contraditoria.

## Reversao

O NIC e aditivo. Pode ser desativado removendo seu consumo pelo runtime e ignorando `collective_patterns.json`; memoria e checkpoints anteriores permanecem legiveis. A reversao ontologica exige retirar a camada da sequencia de boot e restaurar as dependencias bidirecionais.

## Criterios de validacao

- ontologia e Regra Dourada validas;
- padrao coletivo com dado identificavel rejeitado;
- entidade A incapaz de consultar padrao individual da entidade B;
- evidencia contraditoria reduzindo confianca;
- adulteracao da persistencia detectada pelo checkpoint;
- suite anterior sem regressao;
- capacidade formal registrada em `capabilities.yaml`.

## Emenda de compatibilidade - Modelo Cognitivo Universal

Desde a adocao do ADR-0003, cada padrao persistido inclui `cognitive_envelope`. A mudanca e aditiva: campos e regras desta RFC permanecem validos, enquanto contexto, evidencia, confianca, probabilidade, escala, obstaculos, consequencias e alternativas ganham projecao universal. Padroes legados continuam legiveis e sao mediados quando recuperados.
