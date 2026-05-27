# Rotas ML Frontend

Frontend do sistema Rota Líquida.

## Stack
- React
- TypeScript
- Vite
- TailwindCSS
- React Router
- Axios
- Firebase Web SDK

## Documentação técnica por módulos
- [Documentação Geral](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/README.md)
- [Módulo app-shell](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/app-shell/README.md)
- [Módulo api](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/api/README.md)
- [Módulo components](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/components/README.md)
- [Módulo context](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/context/README.md)
- [Módulo lib](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/lib/README.md)
- [Módulo pages](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/pages/README.md)
- [Módulo types](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/types/README.md)
- [Módulo utils](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/utils/README.md)
- [Módulo styles](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/styles/README.md)
- [Módulo public-assets](/Users/albertdumontsilvafreitas/Documents/ROTAS_ML/frontend/docs/modules/public-assets/README.md)

## Executar localmente
```bash
cp .env.example .env
npm install
npm run dev
```

App local: `http://localhost:5173`

## Variáveis de ambiente
- `VITE_API_BASE_URL`: URL base da API backend.
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

## Build
```bash
npm run build
npm run preview
```

## Deploy
- Recomendado: Vercel (Vite).
- Definir variáveis `VITE_*` no ambiente da plataforma.

## Publicação segura (repositório público)
Antes de publicar, confirme:
1. `.env` e credenciais locais não estão versionados.
2. Chaves de API reais não aparecem em commits antigos.
3. Segredos comprometidos já foram rotacionados.
4. Valores de produção estão apenas no painel da Vercel/Render.
