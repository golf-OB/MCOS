# Guia de Contribuição · Organismo Cognitivo

Este documento orienta os desenvolvedores e agentes sobre como contribuir com o **Organismo Cognitivo (MCOS)**, detalhando o fluxo de Pull Requests, diretrizes de código e como rodar as validações locais obrigatórias antes de submeter qualquer alteração.

---

## 🛠️ Fluxo de Trabalho e Pull Requests

Para manter a consistência e a integridade ontológica do sistema, seguimos o seguinte fluxo de contribuição:

```mermaid
flowchart TD
    A["Criar Branch Local"] --> B["Fazer Alterações"]
    B --> C["Regenerar e Validar Ontologias<br/>(Local)"]
    C --> D["Commit local<br/>(Git Hook ativo)"]
    D --> E["Push para o GitHub"]
    E --> F["Criar Pull Request para 'main'"]
    F --> G["Validação Automatizada no CI<br/>(GitHub Actions)"]
    G --> H["Merge Autorizado"]
```

1. **Crie uma branch de funcionalidade:**
   ```bash
   git checkout -b feature/sua-feature
   ```
2. **Execute as validações e atualize o grafo localmente** antes de realizar commits (detalhado abaixo).
3. **Crie o Pull Request (PR):**
   * O PR deve ser direcionado para a branch `main`.
   * A branch `main` possui proteção contra merges diretos e exige que as validações do GitHub Actions passem com sucesso.

---

## ⚙️ Rodando Validações Locais

Toda modificação na estrutura ontológica do repositório deve respeitar as regras definidas na ontologia do MCOS.

### 1. Validação de Ontologias e Grafo de Dependências
O script principal de validação é o [validate_ontology.py](file:///c:/Users/moise/Documents/Organismo%20Cognitivo/validate_ontology.py). Ele analisa a árvore de documentos ontológicos, detecta possíveis conflitos e reconstrói o arquivo de mapeamento do grafo de dependências ([dependency_graph.md](file:///c:/Users/moise/Documents/Organismo%20Cognitivo/dependency_graph.md)).

Execute localmente com:
```bash
python validate_ontology.py
```

### 2. Validação de Capacidades (MCOS Capabilities)
Para garantir que as classes de implementação e os arquivos de teste correspondentes existam para cada capacidade declarada em `capabilities.yaml`:
```bash
python validators/validate_capabilities.py
```

### 3. Execução de Testes Unitários
Para validar se as modificações de código mantêm o funcionamento correto do core:
```bash
python -m unittest discover -s tests -v
```

---

## ⚓ Git Hook de Pre-Commit

O repositório está configurado para utilizar hooks de validação local por meio da pasta `.githooks`. O hook de pre-commit ([pre-commit](file:///c:/Users/moise/Documents/Organismo%20Cognitivo/.githooks/pre-commit)) roda automaticamente o script [validate_ontology.py](file:///c:/Users/moise/Documents/Organismo%20Cognitivo/validate_ontology.py).

Caso seu hook local não esteja ativo, configure-o para apontar para a pasta do repositório rodando:
```bash
git config core.hooksPath .githooks
```

---

## 📜 Padrões de Mensagens de Commit

Utilize mensagens semânticas curtas e objetivas:
* `feat:` para novas funcionalidades ou ontologias.
* `fix:` para correções de bugs em validações ou core.
* `docs:` para melhorias exclusivas de documentação.
* `chore:` para manutenção de infraestrutura, hooks ou pipelines.
