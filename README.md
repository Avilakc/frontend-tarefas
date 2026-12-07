# frontend-tarefas

[![CI](https://github.com/Avilakc/frontend-tarefas/actions/workflows/ci.yml/badge.svg)](https://github.com/Avilakc/frontend-tarefas/actions/workflows/ci.yml)

Interface web de **tarefas colaborativas**: projetos com membros, convites por link e permissões por papel. Consome a [api-tarefas](https://github.com/Avilakc/api-tarefas).

- **Demo:** https://frontend-tarefas.vercel.app
- **API e documentação:** [api-tarefas](https://github.com/Avilakc/api-tarefas) · [Swagger](https://api-tarefas-omega.vercel.app/docs)
- **Planejamento:** [quadro do projeto](https://github.com/users/Avilakc/projects/2)

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · TanStack Query · react-hook-form · axios · Vitest + Testing Library

![Página de um projeto vista pela dona: tarefas com responsável, membros e convites](docs/tela-projeto.png)

## Funcionalidades

- **Projetos:** lista com meu papel e contagens, criação, edição e exclusão (dono).
- **Tarefas do projeto:** responsável escolhido na criação e trocado direto na lista, filtros por status e por responsável, paginação, edição inline e atualização otimista.
- **Minhas tarefas:** tudo o que está atribuído a mim, em todos os projetos.
- **Membros:** o dono muda papéis, remove pessoas e transfere a posse; os demais podem sair do projeto. Ações destrutivas pedem confirmação.
- **Convites por link:** o dono escolhe o papel, gera o link, copia e pode revogar os pendentes. Quem abre o link vê o projeto e o papel antes de aceitar.
- **Interface por papel:** o leitor vê tudo, mas sem formulários nem botões que dariam 403.

## Decisões técnicas

**O token do convite fica no fragmento da URL** (`/convite#token`). O navegador nunca envia o que vem depois do `#`, então o token não aparece nos logs da Vercel nem no `Referer`. A página lê o fragmento e manda o token para a API no corpo de um `POST`. Depois do aceite, a navegação usa `replace` para tirar o link do histórico.

**Convite funciona para quem ainda não está logado.** O `ProtectedRoute` guarda a página pedida (com o `#token`) no estado da navegação; o login e o cadastro preservam esse destino e voltam para ele. Só caminhos internos são aceitos como destino, para o login não virar um redirecionador aberto.

**A API decide, a interface acompanha.** As regras de papel ficam em `lib/permissoes.ts` e só escondem o que a API recusaria. Quem não participa de um projeto recebe 404 da API, e a tela mostra "Projeto não encontrado", sem confirmar que ele existe.

**Cache coerente.** As chaves do TanStack Query seguem a hierarquia dos dados (`["projetos"]`, `["tarefas", projetoId, ...]`, `["membros", projetoId]`). Mudar um membro invalida membros, projetos (papel e contagens) e tarefas (responsáveis). No logout o cache é limpo, para a próxima conta não ver dados da anterior.

## Como rodar

Com a [API](https://github.com/Avilakc/api-tarefas) rodando em `http://localhost:3000`:

```bash
npm install
npm run dev            # http://localhost:5173
```

Em desenvolvimento as chamadas vão para `/api`, que o Vite repassa para a API (veja `vite.config.ts`), então não é preciso configurar CORS localmente.

| Variável          | Descrição |
| ----------------- | --------- |
| `VITE_API_URL`    | URL da API. **Obrigatória no build de produção**; em dev, usa `/api` |
| `API_DEV_TARGET`  | Para onde o Vite repassa `/api` em dev (padrão: `http://localhost:3000`) |

| Script | O que faz |
| ------ | --------- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes (Vitest + Testing Library); `npm run test:watch` para modo interativo |
| `npm run lint` | ESLint |
| `npm run build` | Checagem de tipos + build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |

## Estrutura

```
src/
├── components/   painéis e peças reutilizáveis (ProjectTasks, MembersPanel, InvitesPanel, TaskItem...)
├── context/      sessão do usuário (AuthProvider, useAuth)
├── layouts/      cabeçalho e navegação das páginas logadas
├── lib/          token, permissões por papel, mensagens de erro, destino após o login
├── pages/        Login, Register, Projects, ProjectPage, MyTasks, InvitePage
├── routes/       rotas e ProtectedRoute
├── services/     cliente axios, chamadas e tipos da API
└── test/         setup, fixtures e utilitários dos testes
```

## Testes

Os testes ficam ao lado do código (`*.test.ts(x)`) e simulam o uso real: clicam, digitam e conferem o que aparece na tela, com a API mockada na camada de serviços. Destaques:

- Mesma tela vista por dono, editor e leitor.
- Convite: aceitar, link sem token, expirado, já membro e falha no aceite.
- Fluxo completo de quem chega deslogado por um convite, passando pelo cadastro e pelo login.
- Confirmações: remover, transferir e sair só acontecem depois de confirmar.

O **CI** (GitHub Actions) roda lint, testes, build e `npm audit` a cada push e pull request.

## Segurança

- O build de produção inclui uma Content Security Policy (meta tag gerada em `vite.config.ts`) que só permite scripts e estilos do próprio site e requisições para a origem do `VITE_API_URL`. Como o token fica no `localStorage`, isso reduz o impacto de um eventual XSS.
- O `vercel.json` adiciona `frame-ancestors 'none'` e `X-Frame-Options` (contra clickjacking), `nosniff`, `Referrer-Policy` e `Permissions-Policy`.
- Quando a API responde 401, a sessão é encerrada sem recarregar a página; tokens já expirados são descartados ao abrir o app.

## Deploy (Vercel)

1. Em **Settings → Environment Variables**, defina `VITE_API_URL` com a URL da API, sem barra no final.
2. Faça um novo deploy (variáveis `VITE_*` são lidas no build).
3. Na API, o `CORS_ORIGIN` precisa conter a URL deste frontend.

O `vercel.json` redireciona qualquer rota para o `index.html`, necessário para o React Router: sem isso, abrir um link de convite ou recarregar `/projetos/1` daria 404.
