# Módulo `context`

## Objetivo
Gerenciamento de estado global de autenticação.

## Arquivos
- `src/context/AuthContext.tsx`

## Responsabilidades
- Persistir token no `localStorage`.
- Configurar header `Authorization` no Axios.
- Expor login Firebase, login demo, logout e usuário atual.
