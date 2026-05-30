# Arquitetura - SobraRota Frontend

## 1. Visão geral
Aplicação React responsável por autenticação de usuário, visualização financeira das rotas e exportação de relatórios.

## 2. Fluxo de autenticação
1. Usuário realiza login com Google ou modo demonstração.
2. Backend retorna `token` e dados básicos do usuário.
3. Frontend persiste sessão e injeta `Authorization` no client HTTP.
4. Em `401`, sessão é limpa e usuário retorna ao login.

## 3. Fluxo de cadastro de rota
1. Usuário preenche formulário em `Nova rota`.
2. Frontend mostra prévia financeira para UX.
3. Backend recebe payload e recalcula os valores finais.

## 4. Cálculos financeiros
O frontend exibe pré-visualização para feedback rápido, mas os cálculos oficiais são sempre recalculados no backend antes de salvar.

## 5. Estrutura do frontend
- `src/pages`: páginas principais
- `src/components`: UI e layout
- `src/context`: estado de autenticação
- `src/api`: chamadas HTTP
- `src/lib`: infraestrutura de integração
- `src/utils`: exportação e formatadores

## 6. Exportação de relatórios
- CSV: com BOM UTF-8 e sanitização de células.
- PDF: layout visual com resumo + tabela.
- Excel: abas de resumo, rotas e comparativo.

## 7. Decisões técnicas
- Vite para build rápido.
- Axios com interceptador global de sessão.
- Tailwind para padronização visual.
- Exportação desacoplada em utilitário dedicado.

## 8. Melhorias futuras
- Testes unitários para utilitários e fluxos de sessão.
- Migração para sessão via cookie HttpOnly.
- Observabilidade no frontend de produção.
