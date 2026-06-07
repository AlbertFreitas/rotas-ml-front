# SobraRota

Sistema financeiro para entregadores acompanharem quanto realmente sobra em cada rota.

![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=111827)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178C6?logo=typescript&logoColor=white)
![Status](https://img.shields.io/badge/status-ativo-1f7a1f)
![License](https://img.shields.io/badge/license-MIT-blue)

## Descrição
O SobraRota ajuda entregadores a registrar rotas, calcular gasto com combustível, acompanhar lucro líquido, comparar períodos e exportar relatórios financeiros.

## Funcionalidades
- Login com Google
- Modo demonstração
- Dashboard financeiro responsivo
- Cadastro de rotas
- Edição de rotas com recálculo financeiro
- Gestão de veículo padrão
- Histórico e filtros de rotas
- Relatórios com exportação CSV, PDF e Excel

## Destaques técnicos
- Aplicação React + TypeScript com Vite
- Integração com API REST
- Rotas protegidas por autenticação
- Dashboard mobile-first
- Exportação de relatórios em CSV, PDF e Excel
- Sanitização contra CSV Injection
- Tratamento central de 401 e sessão expirada
- Documentação de segurança com `SECURITY_AUDIT.md`

## Por que este projeto é relevante?
O SobraRota simula um sistema real de gestão financeira para entregadores, resolvendo uma dor prática: entender quanto realmente sobra depois dos custos com combustível. O projeto foi desenvolvido com foco em regras de negócio, segurança, organização de código, responsividade e experiência do usuário.

## Tecnologias
- React
- TypeScript
- Vite
- TailwindCSS
- React Router
- Axios
- Firebase Web SDK
- react-icons
- jsPDF / jsPDF-Autotable
- xlsx

## Arquitetura resumida
- `src/pages`: telas do sistema
- `src/components`: componentes reutilizáveis
- `src/api`: serviços de comunicação com backend
- `src/context`: sessão e autenticação
- `src/lib`: client HTTP e Firebase
- `src/utils`: formatadores e exportações
- `src/types`: contratos de dados

## Como rodar localmente
1. Clone o repositório.
2. Instale dependências:
```bash
npm install
```
3. Configure ambiente:
```bash
cp .env.example .env
```
4. Execute em desenvolvimento:
```bash
npm run dev
```

Frontend local: `http://localhost:5173`

## Variáveis de ambiente
Consulte `.env.example`.

Variáveis públicas permitidas:
- `VITE_API_BASE_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

> Importante: variáveis `VITE_*` ficam expostas no bundle. Nunca armazene segredos nelas.

## Scripts
- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run lint`
- `npm run audit`

## Segurança
O projeto foi revisado com foco em boas práticas de segurança, incluindo autenticação JWT no backend, validação de entrada com Yup, CORS restrito, Helmet, rate limit, tratamento seguro de erros e sanitização contra CSV Injection.

Arquivos relacionados:
- `SECURITY.md`
- `SECURITY_AUDIT.md`
- `ARCHITECTURE.md`

## Deploy
- Frontend: Vercel
- Backend: Render
- Banco: Neon

Como o frontend é uma SPA, o deploy na Vercel usa rewrites para redirecionar rotas internas para o `index.html`, evitando erro 404 ao recarregar URLs como `/nova-rota` e `/rotas`.

## Autor
Albert Freitas  
GitHub: https://github.com/AlbertFreitas  
LinkedIn: https://linkedin.com/in/albert-freitas-a56a62280/  
Instagram: @albert.dsf  
Email: freitasalbert4@gmail.com  
Localização: São Luís - MA
