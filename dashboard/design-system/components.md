# Componentes & Receitas de Layout

## Glassmorphic Cards
- Fundo: `rgba(21, 21, 21, 0.78)`
- Desfoque: `backdrop-filter: blur(16px)`
- Bordas: `1px solid var(--border)` ou `1px solid rgba(194, 245, 0, 0.25)`
- Hover: Elevado com iluminação `var(--shadow-lime)`

## Tabelas HTML Nativas
- Cabeçalhos: **Space Grotesk** em verde limão (`#C2F500`) sobre superfícies `var(--surface2)`.
- Rolagem: Wrapper responsivo `.markdown-table-wrapper`.

## Code Viewer
- Números de linha empilhados verticalmente (`white-space: pre`).
- Realce de sintaxe semântico nativo (Keywords, Strings, Builtins, Functions, Comments).
- Botão instantâneo `📋 Copiar Código` com notificação Toast.
