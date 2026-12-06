# frontend-tarefas

Interface web da lista de tarefas, consumindo a [api-tarefas](../api-tarefas).

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, react-hook-form, axios.

## Como rodar

Com a API rodando em `http://localhost:3000`:

```bash
npm install
npm run dev            # http://localhost:5173
```

Em desenvolvimento as chamadas vão para `/api`, que o Vite repassa para `http://localhost:3000` (veja `vite.config.ts`). Não é preciso configurar CORS localmente.

| Variável       | Descrição                                                        |
| -------------- | ---------------------------------------------------------------- |
| `VITE_API_URL` | URL da API. **Obrigatória no build de produção**; em dev, usa `/api` |

Em produção, a URL do frontend precisa estar no `CORS_ORIGIN` da API.

### Segurança

O build de produção inclui uma Content Security Policy (meta tag gerada em `vite.config.ts`) que só permite scripts do próprio site e requisições para a origem do `VITE_API_URL`. Como o token fica no `localStorage`, isso reduz o impacto de um eventual XSS. Se a hospedagem permitir, prefira enviar a mesma política como header HTTP e adicionar `frame-ancestors 'none'`.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — checagem de tipos + build de produção em `dist/`
- `npm run lint` — ESLint
- `npm test` — testes (Vitest + Testing Library); `npm run test:watch` para modo interativo
- `npm run preview` — serve o build localmente

## Estrutura

```
src/
  components/   componentes reutilizáveis (FormField, TaskItem)
  context/      sessão do usuário (AuthProvider, useAuth)
  lib/          token no localStorage, mensagens de erro, QueryClient
  pages/        Login, Register, Tasks
  routes/       rotas e ProtectedRoute
  services/     cliente axios e chamadas à API
  test/         setup e utilitários dos testes
```

Os testes ficam ao lado do código (`*.test.ts(x)`). O CI (`.github/workflows/ci.yml`) roda lint, testes, build e `npm audit` a cada push e pull request.

## Funcionalidades

- Cadastro e login (JWT)
- Criar, concluir, excluir e editar tarefas (botão "Editar" ou duplo clique; Enter salva, Esc cancela)
- Filtro por status (todas, pendentes, concluídas) e paginação de 10 em 10

O token JWT fica no `localStorage`. Quando a API responde 401 (token expirado), a sessão é encerrada e o usuário volta para o login; tokens já expirados são descartados ao abrir o app.
