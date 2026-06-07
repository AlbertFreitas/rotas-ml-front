# Security Audit - SobraRota (Frontend)

## Data da revisão
2026-05-29

## Escopo
- Frontend
- Autenticação e sessão
- Comunicação com API
- Exportação de relatórios
- Variáveis de ambiente
- Dependências
- Documentação

## Itens avaliados
- Armazenamento de token
- Limpeza de sessão no logout
- Tratamento de sessão expirada
- XSS (dangerouslySetInnerHTML, innerHTML, eval)
- Exposição de segredos em `VITE_*`
- Tratamento de erro amigável
- Exportação CSV/PDF/Excel
- Sanitização contra CSV Injection

## Melhorias aplicadas
- Adicionado timeout no client HTTP (`axios`).
- Adicionado interceptador para 401 com evento central de sessão expirada.
- Atualizado `AuthContext` para limpar sessão automaticamente após 401.
- Adicionada tela de carregamento para validação de sessão em rotas protegidas.
- Reforçado redirecionamento seguro para `/login` quando a sessão expira.
- Adicionado `vercel.json` com rewrite SPA para evitar 404 em rotas internas após reload.
- Padronizado tratamento de erro amigável com `getUserErrorMessage`.
- Adicionada sanitização de células para mitigar CSV Injection nas exportações.
- Removida exibição de erros técnicos na maioria dos fluxos de UI.

## Vulnerabilidades encontradas e corrigidas
1. Possível CSV Injection em campos textuais exportados.
- Correção: sanitização de células iniciadas com `=`, `+`, `-` e `@`.

2. Tratamento inconsistente de erro da API no frontend.
- Correção: helper central para mensagens seguras e amigáveis.

3. Sessão expirada sem fluxo centralizado.
- Correção: interceptador de 401 + limpeza global de sessão.

4. Reload de rotas privadas quebrando o fluxo autenticado na hospedagem SPA.
- Correção: `ProtectedRoute` com loading de sessão + rewrite SPA na Vercel.

## Pontos de atenção futuros
- Considerar migração para cookies HttpOnly (exige ajuste arquitetural backend/frontend).
- Criar testes automatizados para utilitários críticos e fluxo de sessão.
- Adicionar telemetry de falhas no frontend em produção.
- `npm audit` reportou 1 vulnerabilidade alta em `xlsx` (sem fix disponível no canal atual). Monitorar advisories e atualizar quando houver patch.

## Conclusão
O frontend passou por revisão com foco em segurança prática e UX resiliente. Foram aplicadas melhorias em tratamento de sessão, robustez de exportação e mensagens de erro, mantendo compatibilidade com o backend atual.

## Checklist de qualidade
- [x] JWT com expiração (validado no fluxo com backend)
- [x] CORS restrito por ambiente (backend)
- [x] Validação no backend + UX de validação no frontend
- [x] Isolamento de dados por usuário (backend)
- [x] Tratamento de erros amigável
- [x] Sanitização contra CSV Injection
- [x] Variáveis sensíveis fora do frontend
- [x] README atualizado
- [x] SECURITY.md criado
- [x] SECURITY_AUDIT.md criado
- [x] ARCHITECTURE.md criado
- [ ] Testes automatizados completos
- [ ] CI/CD com auditoria automática
- [ ] Cookie HttpOnly para sessão
