# Relatório da Tarefa 1.0: Esqueleto Angular estático + função stub

Data: 29/12/2026.

**Status:** concluída **localmente**. A prévia na Vercel (subtarefas 1.4 e 1.5) foi adiada pelo usuário: "sem vercel
agora roda só local". O risco principal da techspec (Vercel servir o estático e `api/` juntos) **continua sem prova
na Vercel** e precisa ser conferido no primeiro deploy.

## O que foi feito

| Item | Onde |
|---|---|
| Projeto Angular 22 com `outputMode: "static"`, sem `server.ts` nem `express` | `site/angular.json`, `site/package.json` |
| Prerender de todas as rotas | `site/src/app/app.routes.server.ts` (`RenderMode.Prerender` em `**`) |
| Função stub `POST` que devolve `{ ok: true }` | `site/api/contato.ts` |
| Vitest só da API, ambiente Node, e checagem de tipos | `site/vitest.api.config.ts`, `site/tsconfig.api.json` |
| Servidor local que imita a Vercel (substitui a prévia) | `site/scripts/servidor-local.mjs`, `npm run serve:local` |
| Playwright contra o build estático servido pelo servidor local | `site/playwright.config.ts` |
| Configuração da Vercel pronta para o deploy futuro | `site/vercel.json` |

### Servidor local (decisão)

O servidor local substitui a prévia enquanto a Vercel estiver adiada. Ele:

- serve `dist/td-site/browser` com a mesma ordem do `cleanUrls`: arquivo, `<rota>.html`, `<rota>/index.html`;
- encaminha `/api/<nome>` para `api/<nome>.ts` e chama o handler exportado com o nome do método HTTP;
- ignora nomes que começam com `_` (pasta `_lib` da 6.0);
- recusa caminho fora da raiz (`..`) e só escuta em `127.0.0.1`.

O Node 24.21 importa o `.ts` direto (remoção de tipos nativa). Por isso o `package.json` ganhou `"type": "module"`;
sem ele, o Node avisava que `api/contato.ts` não tinha tipo de módulo. O `http-server` saiu das dependências.

## Versões (regra: publicadas há 14 dias ou mais em 29/12/2026)

Datas lidas com `npm view <pacote> time`:

| Pacote | Versão | Publicada |
|---|---|---|
| @angular/cli, @angular/build, @angular/ssr | 22.3.1 | 09/12/2026 |
| @angular/core, @angular/compiler-cli (e demais @angular/*) | 22.3.3 | 09/12/2026 |
| typescript | 6.0.3 | 16/04/2026 |
| vitest | 5.1.2 | 25/11/2026 |
| @playwright/test | 1.66.0 | 10/12/2026 |
| jsdom | 31.3.0 | 13/12/2026 |
| prettier | 3.10.3 | 14/12/2026 |
| @types/node | 24.19.5 | 10/12/2026 |
| rxjs | 7.8.2 | 22/02/2025 |
| tslib | 2.9.1 | 30/10/2026 |

As versões mais novas (Angular 22.3.2/22.3.4 e Playwright 1.66.1) foram trocadas por estas porque tinham menos de
14 dias.

## Evidência

### Build

```
npx ng build
Prerendered 1 static route.
Application bundle generation complete.
```

Na subtarefa 1.2, a rota temporária `servicos/teste` gerou `dist/td-site/browser/servicos/teste/index.html`. A rota
foi removida depois.

### Testes

```
npx ng test --no-watch                              Tests  2 passed (2)
npx vitest run --config vitest.api.config.ts        Tests  1 passed (1)
npx tsc -p tsconfig.api.json                        exit 0
npx playwright test                                 3 passed
npx prettier --check src api e2e scripts playwright.config.ts   exit 0
```

E2E (`site/e2e/esqueleto.spec.ts`):

1. a página `/` abre e tem `<title>`;
2. o HTML bruto de `GET /` já contém `Hello, td-site` (prova do prerender);
3. `POST /api/contato` no mesmo servidor devolve 200 e `{ ok: true }` (substitui a 1.5 enquanto não há Vercel).

### Conferência manual no servidor local (`PORTA=4310 node scripts/servidor-local.mjs`)

```
GET  /                    200 text/html; charset=utf-8
POST /api/contato         {"ok":true} 200
GET  /api/contato         Método não permitido 405
GET  /../package.json     Não encontrado 404   (curl --path-as-is)
POST /api/_lib            Função não encontrada 404
GET  /nao-existe          404
```

### Revert-checks

| Teste | Mudança desfeita | Resultado sem a mudança | Resultado com a mudança |
|---|---|---|---|
| E2E "HTML já vem pré-renderizado" | `RenderMode.Prerender` trocado por `RenderMode.Client` | "Prerendered 0 static routes", 1 failed | passed |
| `api/contato.spec.ts` | stub devolvendo `{ ok: false }` | 1 failed | passed |
| E2E "site e função juntos" | servidor com `http-server` (antes do servidor local) | 1 failed (status ≠ 200) | passed |
| E2E "site e função juntos" | encaminhamento de `/api` desligado (`const funcao = null`) | 1 failed | passed |

## Correções depois do `task-reviewer` (veredito: aprovado com observações, `1_task_review.md`)

| Item do revisor | Correção |
|---|---|
| URL malformada (`/%E0%A4%A`) dava 500 com stack | `decodeURIComponent` em `try/catch`, responde 400 |
| Sem o redirect 308 do `cleanUrls` | `/x.html` e `/x/index.html` redirecionam (308) para a URL limpa |
| Garantias do servidor só provadas à mão | `e2e/servidor-local.spec.ts` com 4 testes (traversal, 400, 405, 308) |
| Corpo sem limite; vários `set-cookie` juntados | Limite de 4,5 MB (413) e `set-cookie` repassado como lista |
| E2E podia testar `dist/` velho | `webServer` roda `npx ng build` antes de servir |
| `format` e `format:check` sem `scripts/` e configs | Incluídos `scripts`, `playwright.config.ts` e `vitest.api.config.ts` |
| `1_task.md` desatualizado | CLI 22.3.1, servidor local, `npm run format:check` e caixas marcadas |

Não corrigido de propósito:

- `import()` da função fica em cache no servidor local: depois de mudar `api/*.ts`, é preciso reiniciar o servidor (o
  Playwright já sobe um novo a cada execução).
- `src/index.html` com `lang="en"` e título "TdSite": é da tarefa 3.0 (shell e SEO).
- Filtro de `_` em `api/`: hoje não existe nenhum `api/_*.ts`, então nenhum teste consegue falhar sem ele. Ganha teste
  na 6.0, quando a pasta `_lib` existir.

Revert-checks dos testes do servidor (`npx playwright test e2e/servidor-local.spec.ts -g ...`):

| Teste | Proteção desfeita | Sem a proteção |
|---|---|---|
| caminho com `..` (três níveis acima) | `dentroDe` devolvendo o caminho sem conferir a raiz | 1 failed |
| codificação inválida devolve 400 | tratamento do `URIError` trocado por `throw` | 1 failed |
| método sem handler devolve 405 | checagem `typeof handler` removida | 1 failed |
| `.html` redireciona com 308 | `urlLimpa` desligada | 1 failed |

Primeira versão do teste de traversal (`/../package.json`, um nível só) passava mesmo sem a guarda, porque
`dist/td-site/package.json` não existe. Foi trocada pela de três níveis, que falha sem a guarda.

Resultado final: `ng test` 2 passed, `test:api` 1 passed, `tsc` exit 0, `npm run format:check` exit 0,
`npx playwright test` 7 passed.

## Pendências

- **Vercel (1.4 e 1.5):** login, `npx vercel@69.2.0 deploy` (prévia) e `curl` na URL `*.vercel.app`. Só com ordem do
  usuário. Nunca no domínio real.
- **Risco a conferir no primeiro deploy (suposição, não verificada):** a Vercel pode transformar os
  `api/**/*.spec.ts` em funções. Se isso acontecer, excluir os testes do deploy (por exemplo com `.vercelignore`).
- O aviso do npm sobre o script de instalação de `msgpackr-extract` ficou sem aprovação: é módulo nativo opcional.
