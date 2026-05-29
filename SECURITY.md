# Política de Segurança

Obrigado por ajudar a manter o SobraRota seguro.

## Como reportar uma vulnerabilidade
Envie um email para:

- freitasalbert4@gmail.com

Inclua:
- Descrição da vulnerabilidade
- Passos para reproduzir
- Impacto esperado
- Prints ou logs, se houver
- Sugestão de correção, se possível

## Escopo
Este projeto inclui:
- Frontend
- Integração com API REST
- Fluxo de autenticação
- Exportação de relatórios

## Boas práticas aplicadas
- Sessão limpa no logout
- Tratamento de 401 com expiração de sessão
- Sem uso de `dangerouslySetInnerHTML`
- Sanitização de exportação CSV/planilha
- Variáveis sensíveis fora do frontend
