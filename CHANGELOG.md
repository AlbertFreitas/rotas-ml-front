# Changelog

## v1.1.2

### Adicionado
- Modal de detalhes da rota.
- Visualização completa das observações da rota.
- Indicador visual para rotas com observações.
- Melhorias de acessibilidade nos botões de ação.
- Tela de carregamento para verificação de sessão.
- Modal de edição de rota com pré-visualização dos cálculos.
- Biblioteca `react-icons` para ícones de redes sociais no rodapé.

### Melhorado
- Experiência da tela de Rotas.
- Organização das informações financeiras por rota.
- Visualização mobile dos detalhes da rota.
- Ícones reais das redes sociais no rodapé principal e no rodapé do login.

### Corrigido
- Corrigido funcionamento da edição de rotas.
- Corrigido reload de rotas internas na Vercel.
- Corrigido fluxo de sessão expirada em rotas protegidas.

## v1.1.1

### Segurança
- Timeout padrão no client HTTP.
- Interceptador para sessão expirada (401).
- Limpeza centralizada de sessão no `AuthContext`.
- Sanitização anti CSV Injection nas exportações.
- Mensagens de erro mais seguras e amigáveis.

### Qualidade
- Refino da identidade SobraRota.
- Ajustes de versão visível para 1.1.1.
- Organização de documentação para portfólio.

### Documentação
- README reestruturado.
- `SECURITY.md` criado.
- `SECURITY_AUDIT.md` criado.
- `ARCHITECTURE.md` criado.

## v1.0.0

### Adicionado
- Dashboard financeiro
- Cadastro de rotas
- Histórico
- Relatórios
- Exportação CSV, PDF e Excel
- Login e modo demonstração
