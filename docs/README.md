# Documentação do Frontend

Este diretório organiza a documentação técnica do frontend por módulos/pastas.

## Visão rápida
- Stack: React + TypeScript + Vite + Tailwind + Firebase Web SDK.
- Entrada da aplicação: `src/main.tsx`.
- Composição de rotas: `src/App.tsx`.
- Estado de autenticação: `src/context/AuthContext.tsx`.

## Módulos
- [app-shell](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/app-shell/README.md)
- [api](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/api/README.md)
- [components](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/components/README.md)
- [context](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/context/README.md)
- [lib](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/lib/README.md)
- [pages](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/pages/README.md)
- [types](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/types/README.md)
- [utils](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/utils/README.md)
- [styles](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/styles/README.md)
- [public-assets](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/public-assets/README.md)

## Fluxo da aplicação
1. Usuário acessa `/login`.
2. Login pode ocorrer via Firebase (Google) ou modo demo.
3. JWT é persistido e configurado no Axios.
4. `ProtectedRoute` protege `/` e carrega dashboard.
5. Dashboard consome endpoints da API backend.

## Segurança para publicação pública
- Nunca versionar `.env` com URLs privadas/chaves.
- Variáveis reais ficam apenas na Vercel.
- Revisar devtools logs antes de publicar screenshots com payload sensível.
