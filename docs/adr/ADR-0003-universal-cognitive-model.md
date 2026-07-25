# ADR-0003: Adotar o Modelo Cognitivo Universal como camada de mediação

## Status

Aceita em 2026-07-20.

## Contexto

Memória, raciocínio, decisão e aprendizado possuíam campos úteis, mas não compartilhavam um contrato universal capaz de impedir entradas sem identidade, propósito, evidência, incerteza e alternativas explícitas.

## Opções consideradas

| Opção | Benefício | Limitação |
| --- | --- | --- |
| Checklist de perguntas nos prompts | Implementação rápida. | Não é verificável, não governa persistência e pode ser ignorado por agentes. |
| Campos opcionais em cada subsistema | Migração simples. | Semântica divergente e bypass silencioso. |
| Envelope universal obrigatório | Contrato único, indexação e validação transversal. | Exige schema, adaptação e migração. |
| Dezesseis microserviços independentes | Isolamento máximo. | Complexidade operacional prematura e latência desnecessária. |

## Decisão

Adotar um `Cognitive Envelope` obrigatório, produzido por 16 Engines permanentes coordenados por um Core modular em processo. O contrato admite valores desconhecidos explícitos e usa um portão antes da memória. Microserviços não serão introduzidos enquanto escala ou isolamento não os justificarem.

## Trade-offs aceitos

- Registros ficam maiores, mitigado por compactação e projeções de leitura.
- A migração exige adapters, mitigada por compatibilidade aditiva e preservação dos originais.
- Heurísticas iniciais são simples, mitigadas por Engines substituíveis e testes de contrato.

## Consequências

- Todos os subsistemas passam a falar o mesmo vocabulário.
- Confiança, probabilidade e evidência deixam de ser intercambiáveis.
- Memória e decisões ganham índices e rastreabilidade multidimensional.
- Agentes recebem contexto estruturado antes de responder.
- Alterar Engines torna-se mudança de DNA e exige migração versionada.

## Gatilhos de revisão

Reavaliar a implantação em processo se houver necessidade comprovada de isolamento de segurança, execução distribuída, latência independente ou equipes com ciclos de implantação autônomos.

