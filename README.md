# Rotas ML Frontend

Frontend em React + TypeScript + Vite + TailwindCSS para o sistema Rota Líquida.

## Stack
- React
- TypeScript
- Vite
- TailwindCSS
- React Router
- Axios
- Firebase Web SDK

## Executar

```bash
cp .env.example .env
npm install
npm run dev
```

App: `http://localhost:5173`

## Variáveis
- `VITE_API_BASE_URL`: URL da API backend.
- `VITE_FIREBASE_*`: dados do projeto Firebase para login com Google.

## Fluxo de login
- `Entrar com Google (Firebase)`: autentica no Firebase e troca o `idToken` por JWT da API.
- `Entrar em modo demonstração`: usa endpoint `POST /auth/demo/login`.
