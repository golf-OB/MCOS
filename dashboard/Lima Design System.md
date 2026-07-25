# Lima Design System v1.2 · Master Specification (Compiled)
> **Manual Operacional & Especificação de Design do Organismo Cognitivo**
> Compilado automaticamente a partir dos módulos em `dashboard/design-system/`.

---

<!-- Module: accessibility.md -->
# Acessibilidade & Convenções Operacionais

## Modelo Cognitivo Universal
- Nao comunicar camada, confianca, prioridade ou estado somente por cor.
- Anunciar `unknown` como "dimensao sem informacao suficiente", e nao como campo vazio.
- Manter ordem de teclado alinhada ao pipeline cognitivo e permitir salto entre as tres camadas.

## Regras WCAG 2.1 AA
- Contraste mínimo 4.5:1 para texto normal e 3:1 para títulos.
- Foco visível em todos os botões e seletores.
- Suporte a `prefers-reduced-motion`.
- Navegação por teclado completa via atalhos e `tabindex`.
- Uso restrito e exclusivamente semântico da cor vermelha (`#FF463A`) para indicar erros críticos.


---

<!-- Module: components.md -->
# Componentes & Receitas de Layout

## Glassmorphic Cards
- Fundo: `rgba(21, 21, 21, 0.78)`
- Desfoque: `backdrop-filter: blur(16px)`
- Bordas: `1px solid var(--border)` ou `1px solid rgba(194, 245, 0, 0.25)`
- Hover: Elevado com iluminação `var(--shadow-lime)`

## Tabelas HTML Nativas
- Cabeçalhos: **Space Grotesk** em verde limão (`#C2F500`) sobre superfícies `var(--surface2)`.
- Rolagem: Wrapper responsivo `.markdown-table-wrapper`.

## Cognitive Envelope Inspector
- Exibir as dezesseis funcoes em tres grupos: estrutural, analitico e metacognitivo.
- Mostrar Engine, estado, valor, confianca e referencias sem promover aliases legados a campos principais.
- Permitir filtrar `unknown`, seguir relacoes de memoria e abrir o rastro das onze etapas.
- Usar revelacao progressiva: resumo metacognitivo primeiro, dimensoes e evidencias sob demanda.
- Marcar etapa pre-armazenamento pendente como falha de integridade de alta severidade.

## Code Viewer
- Números de linha empilhados verticalmente (`white-space: pre`).
- Realce de sintaxe semântico nativo (Keywords, Strings, Builtins, Functions, Comments).
- Botão instantâneo `📋 Copiar Código` com notificação Toast.


---

<!-- Module: tokens.md -->
# Tokens Globais do Lima Design System v1.2

## Cores Principais
- `--lime`: `#C2F500` (Cor de Destaque, Foco e Validação)
- `--purple`: `#A855F7` (Cor Semântica para Ontologia e Memória)
- `--red`: `#FF463A` (RESERVADO EXCLUSIVAMENTE PARA ERROS E ALERTAS)
- `--cyan`: `#38BDF8` (Código, Funções e Runtime)
- `--amber`: `#F59E0B` (Schemas, Alertas Secundários e Avisos)

## Camada de Cognicao Universal
- `--cognition-universal`: `#8B5CF6` para o Universal Cognitive Core.
- `--cognition-structural`: `#38BDF8` para funcoes estruturais.
- `--cognition-analytical`: `#F59E0B` para funcoes analiticas.
- `--cognition-metacognitive`: `#C2F500` para funcoes metacognitivas.
- Estados `unknown` usam padrao tracejado e rotulo textual; nunca apenas reducao de opacidade.

## Escala de Neutros Dark
- `--bg`: `#0A0A0A`
- `--surface`: `#151515`
- `--surface2`: `#1E1E1E`
- `--border`: `#2A2A2A`
- `--text`: `#FFFFFF`
- `--subtle`: `#71717A`


---

