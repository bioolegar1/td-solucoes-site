# Review: Task 1.0 - Esqueleto Angular estático + função stub + prévia na Vercel

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 1_task.md
**Task Type**: Integration
**Status**: APPROVED WITH OBSERVATIONS

## Summary

O diff (commit `41becf9` mais as mudanças não commitadas em `site/`) cria o projeto Angular 22 estático com prerender
de `**`, a função stub `api/contato.ts`, Vitest só da API, Playwright e Prettier. A prévia na Vercel (1.4 e 1.5) ficou
pendente por ordem do usuário ("sem vercel agora roda só local"). No lugar, `site/scripts/servidor-local.mjs` serve o
build estático com URLs limpas e executa as funções de `api/`. Não conto a falta de deploy como falha.

Rodei toda a validação nesta revisão. Tudo passou e bate com o relatório. Testei o servidor local com 14 requisições de
borda: nenhuma variante de path traversal saiu da raiz, e ele só escuta em `127.0.0.1`. Não há problema crítico nem
maior. Ficam observações menores: fidelidade à Vercel, cobertura automatizada do servidor e textos desatualizados na
tarefa.

### Evidência coletada nesta revisão (em `site/`)

```
npx ng build                                   Prerendered 1 static route. / Application bundle generation complete. EXIT 0
npx ng test --no-watch                         Tests  2 passed (2)  EXIT 0
npx vitest run --config vitest.api.config.ts   Tests  1 passed (1)  EXIT 0
npx tsc -p tsconfig.api.json                   EXIT 0
npx playwright test                            3 passed (1.4s)  EXIT 0
npx prettier --check src api e2e scripts playwright.config.ts   All matched files use Prettier code style! EXIT 0
```

Sondagem do servidor local (`PORTA=4311 node scripts/servidor-local.mjs`, `curl --path-as-is`):

```
/                              200
/../package.json               404
/..%2f..%2fpackage.json        404
/..%5c..%5cpackage.json        404
/%2e%2e/%2e%2e/package.json    404
/C:%5cWindows%5cwin.ini        404
/%E0%A4%A                      500   <- URIError: URI malformed (servidor-local.mjs:46)
/%00                           404
/index                         200
/index.html                    200   <- a Vercel com cleanUrls redireciona (308) para /index
/api/contato.spec              404
/api/..%2fpackage              404
/api/_lib                      404
POST /api/contato (chunked)    {"ok":true} 200
HEAD /api/contato              405
POST /api/contato/             {"ok":true} 200
netstat: TCP 127.0.0.1:4311 LISTENING   (só loopback)
```

Datas de publicação (`npm view <pacote> time`). Todas têm 14 dias ou mais em 29/12/2026:

| Pacote | Versão | Publicada (UTC) |
|---|---|---|
| @angular/core | 22.3.3 | 2026-12-09 |
| @angular/cli / build / ssr | 22.3.1 | 2026-12-09 |
| @playwright/test | 1.66.0 | 2026-12-10 |
| prettier | 3.10.3 | 2026-12-14 03:00 |
| jsdom | 31.3.0 | 2026-12-13 |
| vitest | 5.1.2 | 2026-11-25 |
| @types/node | 24.19.5 | 2026-12-10 |
| tslib | 2.9.1 | 2026-10-30 |
| typescript | 6.0.3 | 2026-04-16 |
| vercel (citado nas pendências) | 69.2.0 | 2026-12-14 22:40 |

A troca de `@angular/cli@22.3.2` (exigida em `1_task.md:21`) por 22.3.1 está justificada: a 22.3.2 saiu em
2026-12-16, há 13 dias. `npm ls --depth=0` confirma as versões instaladas.

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| site/scripts/servidor-local.mjs | ⚠️ | 4 (menores) |
| site/playwright.config.ts | ⚠️ | 1 (menor) |
| site/package.json | ⚠️ | 1 (menor) |
| site/e2e/esqueleto.spec.ts | ✅ | 0 |
| site/api/contato.ts | ✅ | 0 |
| site/api/contato.spec.ts | ✅ | 0 |
| site/vitest.api.config.ts | ✅ | 0 |
| site/tsconfig.api.json | ✅ | 0 |
| site/vercel.json | ✅ | 0 |
| site/angular.json | ✅ | 0 |
| site/src/app/app.routes.server.ts | ✅ | 0 |
| site/src/app/app.routes.ts, app.config*.ts, app.ts, app.spec.ts, main.server.ts | ✅ | 0 |
| site/src/index.html | ⚠️ | 1 (menor, fora do escopo) |
| tasks/prd-redesign-site/1_task.md | ⚠️ | 1 (menor) |
| tasks/prd-redesign-site/1_task_relatorio.md | ✅ | 0 |

## Issues Found

### 🔴 Critical Issues

Nenhum problema crítico.

### 🟡 Major Issues

Nenhum problema maior.

### 🟢 Minor Issues

1. **URL malformada devolve 500 e despeja a stack no console** (`site/scripts/servidor-local.mjs:46`).
   `decodeURIComponent` lança `URIError` com `/%E0%A4%A`. O `catch` geral (`:104-108`) responde 500. Não é falha de
   segurança, porque o servidor só escuta em loopback. Mas 400 é a resposta correta.

   ```js
   let decodificado;
   try {
     decodificado = decodeURIComponent(pathname);
   } catch {
     return null; // or answer 400 in servirEstatico
   }
   ```

2. **Fidelidade ao `cleanUrls` da Vercel** (`site/scripts/servidor-local.mjs:44-52`). Com `cleanUrls: true`, a Vercel
   redireciona `/x.html` para `/x` com 308. O servidor local serve `/index.html` com 200. Isso não afeta a tarefa 1.0.
   Pode esconder um problema quando as tarefas de SEO (canônicas e links internos) forem testadas localmente. Basta
   registrar a diferença no comentário do arquivo ou implementar o redirect.

3. **As garantias de segurança do servidor não têm teste automatizado** (`site/scripts/servidor-local.mjs:31-34`,
   `:74`). Traversal, prefixo `_` e 405 foram provados só por `curl` manual (relatório e esta revisão). Se alguém mexer
   em `dentroDe` ou na regex `:101`, nada falha. Sugestão: um `scripts/servidor-local.spec.ts` no Vitest de Node, que
   sobe o servidor numa porta livre e afirma 404 para as variantes da tabela acima.

4. **Pequenas diferenças do servidor local em relação a um runtime real** (`site/scripts/servidor-local.mjs`). Nenhuma
   afeta a 1.0:
   - `:67-71`: `lerCorpo` lê o corpo sem limite de tamanho (a Vercel corta em 4,5 MB).
   - `:91`: `Object.fromEntries(resposta.headers)` junta vários `set-cookie` num só.
   - `:78`: `import()` fica em cache, então mudar `api/*.ts` exige reiniciar o servidor.
   - O `.mjs` não passa pelo `tsc` (`tsconfig.api.json:8`).

5. **O E2E pode rodar contra um build velho** (`site/playwright.config.ts:17`). O `webServer` só serve `dist/`, sem
   construir. Se alguém rodar `npx playwright test` sem `npx ng build` antes, testa o build antigo. O comentário em
   `servidor-local.mjs:3` documenta a ordem. Uma alternativa é um script `e2e` que rode `ng build && playwright test`.

6. **Os scripts `format` e `format:check` não cobrem os arquivos novos** (`site/package.json:13-14`). Eles cobrem
   `src api e2e`. O relatório checa também `scripts playwright.config.ts`, então `npm run format:check` verifica menos
   do que foi declarado.

7. **O texto da tarefa ficou desatualizado** (`tasks/prd-redesign-site/1_task.md`):
   - `:21` exige `@angular/cli@22.3.2` (foi usada a 22.3.1, com justificativa no relatório).
   - `:29` cita `http-server`, que foi removido.
   - `:112` mostra `prettier --check src api e2e` sem `scripts`.
   - As caixas de "Backend/Frontend" e "Testes da Tarefa" continuam `[ ]`, embora estejam feitas.

   Convém anotar as mudanças, como já foi feito para a 1.4 e a 1.5.

8. **Boilerplate do CLI em `src/index.html:2,5`** (`lang="en"`, `<title>TdSite</title>`). Está fora do escopo da 1.0
   (o conteúdo entra nas próximas tarefas). Fica registrado para não ir ao ar assim.

## ✅ Positive Highlights

- **A proteção contra path traversal está correta e foi testada de verdade.** `dentroDe` (`servidor-local.mjs:31-34`)
  aplica `resolve` e depois compara com `raiz + sep`. Isso barra `..`, `%2f`, `%5c` (barra invertida no Windows) e
  caminho absoluto com letra de drive. Byte nulo cai no `catch` de `arquivo` (404).
- **A regex de função `^\/api\/([\w-]+)\/?$`** (`:101`) não aceita ponto nem barra. Por isso `contato.spec` e qualquer
  traversal em `/api/` nunca chegam ao `import()`. Junto com o filtro de `_` (`:76`), imita a Vercel.
- **Bind fixo em `127.0.0.1`** (`:12`, `:111`), confirmado por `netstat`.
- **Os revert-checks do relatório testam a coisa certa.** Por exemplo, `RenderMode.Client` faz o teste de prerender
  falhar com "Prerendered 0 static routes", e desligar o encaminhamento de `/api` derruba o E2E 3.
- **O E2E prova o prerender pelo HTML bruto** (`e2e/esqueleto.spec.ts:9-16`), sem JavaScript, como pede a tarefa.
- **Configuração enxuta e conferível:** `angular.json:35-36` (`server` + `outputMode: "static"`, sem `ssr.entry`, sem
  `server.ts`), `vercel.json` exatamente como pedido, `engines.node: "24.x"`, versões exatas sem `^`.
- **O relatório é honesto sobre o que falta.** Diz que o risco principal da techspec continua **sem prova na Vercel**
  e marca como suposição o risco de `api/**/*.spec.ts` virar função.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ✅ (standalone, prerender estático; o componente raiz ainda é o do CLI) |
| TypeScript | ✅ (strict na API, sem `any`, `tsc` exit 0) |
| Testing | ✅ (unit, API e E2E verdes; revert-checks registrados; o servidor local não tem teste automatizado) |

## Recommendations

1. (Antes da 6.0, quando o servidor passar a receber corpo real) Responder 400 em URL malformada e cobrir as garantias
   do servidor com um teste automatizado (itens 1 e 3).
2. Ampliar `format`/`format:check` para `scripts playwright.config.ts` (item 6).
3. Atualizar `1_task.md` com as divergências aceitas: CLI 22.3.1, servidor local no lugar do `http-server`, comando do
   Prettier (item 7).
4. Registrar no comentário do servidor que ele não faz o redirect 308 de `.html` do `cleanUrls` (item 2).
5. No primeiro deploy liberado pelo usuário: fazer a 1.4 e a 1.5 com `curl` na URL `*.vercel.app`, e conferir se
   `api/contato.spec.ts` aparece como função.

## Verdict

**APROVADO COM OBSERVAÇÕES.** Os requisitos que dá para cumprir sem a Vercel estão atendidos, e tudo foi verificado
nesta revisão: build com prerender, função stub, Vitest de Node, Playwright contra o build servido, Prettier e versões
com 14 dias ou mais. O servidor local substitui a prévia de forma sólida para esta fase: é seguro contra traversal e
só aceita conexões locais. Ele **não** substitui a prova na Vercel, e o risco principal da techspec continua aberto
até a 1.4 e a 1.5. Os itens menores podem ser feitos antes da tarefa 6.0, sem bloquear a 2.0.
