# Tarefa 1.0: Esqueleto Angular estático + função stub + prévia na Vercel

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa cria o projeto vazio, mas já publicado. Ao final:

- existe um projeto Angular 22 em `site/` que gera HTML estático;
- existe uma função `site/api/contato.ts` que só responde `{ ok: true }`;
- os dois estão publicados juntos numa **prévia da Vercel**.

O objetivo é provar cedo o maior risco técnico da techspec: a documentação da Vercel não cobre um site Angular
estático junto com uma pasta `api/` no mesmo projeto.

**Tipo:** Integração

**Tecnologias:** Angular 22 (CLI 22.3.x), Node 24, Vercel Functions, Vitest, Playwright

<requirements>
- Projeto criado com `npx @angular/cli@22.3.1 new td-site --ssr --style=scss --skip-git`, dentro de `site/` (a 22.3.2
  tinha menos de 14 dias de publicada em 29/12/2026; ver relatório).
- `angular.json` com `outputMode: "static"` e sem `ssr.entry`; `src/server.ts` removido. É o formato conferido no build
  de teste descrito na techspec.
- `app.routes.server.ts` com `RenderMode.Prerender` para `**`.
- `site/api/contato.ts` exporta `POST(request: Request)`, que devolve `Response.json({ ok: true })`.
- `site/vercel.json` com `buildCommand: "npx ng build"`, `outputDirectory: "dist/td-site/browser"` e `cleanUrls: true`.
- `package.json` com `"engines": { "node": "24.x" }`.
- Prettier e Playwright configurados. O Playwright usa um `webServer` que gera o build e serve `dist/td-site/browser`
  com `site/scripts/servidor-local.mjs`, que também executa as funções de `api/`.
- Toda dependência instalada numa versão exata com mais de duas semanas de publicada.
- **Nunca** publicar no domínio real nesta tarefa, só a URL de prévia `*.vercel.app`.
</requirements>

## Subtarefas

> **Mudança do usuário (29/12/2026):** "sem vercel agora roda só local". A prévia na Vercel (1.4 e 1.5) fica
> **pendente** até nova ordem. No lugar dela, `site/scripts/servidor-local.mjs` serve o build estático e executa as
> funções de `api/`, e o E2E prova o site e a função juntos nesse servidor.

- [x] 1.1 Criar o projeto em `site/` e trocar para `outputMode: "static"`. Rodar `npx ng build` e conferir que existem
  `dist/td-site/browser/index.html` e `prerendered-routes.json`.
- [x] 1.2 Criar a rota de teste `servicos/teste` e conferir que o build gera `browser/servicos/teste/index.html`.
  Remover a rota depois.
- [x] 1.3 Criar `site/api/contato.ts` (stub) e `site/vitest.api.config.ts`, que roda só `api/**/*.spec.ts` em ambiente
  Node.
- [ ] 1.4 (**pendente, Vercel adiada**) Criar `vercel.json` (feito), ligar o projeto na Vercel (conta do usuário, plano
  Hobby para a prévia) e publicar com `npx vercel deploy` (prévia).
- [ ] 1.5 (**pendente, Vercel adiada**) Na URL de prévia, conferir com `curl` que `GET /` devolve 200 com HTML e que
  `POST /api/contato` devolve 200 com `{"ok":true}`. Feito no servidor local (ver relatório).
- [x] 1.6 Escrever os testes desta tarefa e registrar a evidência (saídas dos comandos e URL da prévia) em
  `1_task_relatorio.md`.

## Detalhes de Implementação

Ver techspec.md, seções **Rotas**, **Controllers** e **Riscos Conhecidos** (primeiro risco). Se a Vercel não servir o
estático e a função juntos, **pare** e registre o erro exato no relatório. Não tente contornos sem falar com o usuário.

### Backend (se aplicável)

- [x] Criar a função stub `site/api/contato.ts` (não há Entity, Repository, Migration nem Java)

### Frontend (se aplicável)

- [x] Projeto Angular estático, `app.routes.ts` e `app.routes.server.ts`
- [x] Estilização: nenhuma nesta tarefa

## Critérios de Sucesso

- `npx ng build` termina com "Prerendered N static routes" e sem erro.
- Prévia da Vercel: `GET /` devolve 200 e `POST /api/contato` devolve `{"ok":true}`, com a saída do `curl` no
  relatório.
- `npx ng test --no-watch`, `npx vitest run --config vitest.api.config.ts` e `npx playwright test` verdes.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check registrado no relatório).

### Backend

- [x] `api/contato.spec.ts`: `POST` devolve status 200 e corpo `{ ok: true }`

### Frontend

- [x] O teste padrão do componente raiz continua verde

### Integração

- [x] `e2e/esqueleto.spec.ts`: a página `/` abre no build estático servido e tem `<title>`; o HTML servido (requisição
  sem JavaScript) já contém o conteúdo do componente raiz, o que prova o prerender

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `site/angular.json`, `site/package.json`, `site/vercel.json`, `site/vitest.api.config.ts`, `site/playwright.config.ts`
- `site/src/app/app.routes.ts`, `site/src/app/app.routes.server.ts`, `site/src/app/app.config*.ts`
- `site/api/contato.ts`, `site/api/contato.spec.ts`, `site/e2e/esqueleto.spec.ts`

## Comandos de Validação

### Backend

```bash
cd site && npx vitest run --config vitest.api.config.ts
```

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npm run format:check
cd site && npx playwright test
```
