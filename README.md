# frontend-tarefas

Interface web da lista de tarefas, consumindo a [api-tarefas](../api-tarefas).

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, react-hook-form, axios.

## Como rodar

Com a API rodando em `http://localhost:3000`:

```bash
npm install
cp .env.example .env   # opcional: ajuste VITE_API_URL
npm run dev            # http://localhost:5173
```

| Variável       | Descrição                                     |
| -------------- | --------------------------------------------- |
| `VITE_API_URL` | URL da API (padrão: `http://localhost:3000`)  |

Em produção, a URL do frontend precisa estar no `CORS_ORIGIN` da API.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — checagem de tipos + build de produção em `dist/`
- `npm run lint` — ESLint
- `npm run preview` — serve o build localmente

## Estrutura

```
src/
  components/   componentes reutilizáveis (FormField)
  context/      sessão do usuário (AuthProvider, useAuth)
  lib/          token no localStorage, mensagens de erro, QueryClient
  pages/        Login, Register, Tasks
  routes/       rotas e ProtectedRoute
  services/     cliente axios e chamadas à API
```

O token JWT fica no `localStorage`. Quando a API responde 401 (token expirado), a sessão é encerrada e o usuário volta para o login; tokens já expirados são descartados ao abrir o app.
