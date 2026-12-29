# Review: Task 2.0 - Design system e tema (claro e escuro)

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 2_task.md
**Task Type**: Frontend
**Status**: APPROVED WITH OBSERVATIONS (2ª revisão, 2026-12-29). A 1ª revisão pediu mudanças; ver
"2ª revisão" no fim.

## Summary

A base visual está bem-feita: tokens semânticos com cores só do original, `ThemeService` enxuto, botão de tema
acessível, `CardComponent` e `SectionHeaderComponent` simples, e testes com revert-check. Os comandos de validação passam.

Há porém um defeito crítico no anti-flash (RF3.4), e o E2E não o pega. No build de produção, o Angular (Beasties) põe
inline só o CSS crítico que casa com o DOM pré-renderizado. Esse DOM não tem `data-theme`, então só os tokens do tema
claro entram inline. A folha completa, com as regras do escuro, carrega de forma assíncrona (`media="print"`). Quem usa
o sistema no escuro vê o primeiro quadro em fundo claro, já com o ícone do sol (que é do tema escuro), enquanto o
`styles-*.css` não chega. O script do `index.html` funciona: o atributo fica certo, mas faltam as regras que o leem.

Escopo: o diff não commitado da tarefa 2.0 sobre `e27c5fd`. Durante a revisão, outros arquivos não rastreados apareceram
na árvore (`site/e2e/shell.spec.ts`, `site/src/app/conteudo/`, `core/seo.service.*`, `layout/site-header/`,
`layout/whatsapp-fab/`, `shared/logo.component.ts`, `shared/whatsapp*`). Eles são da tarefa 3.0 em andamento e não foram
revisados aqui. Os arquivos rastreados da tarefa 2.0 não mudaram entre o início e o fim da revisão (`git diff --stat`
igual).

## Validação executada pelo revisor

| Comando | Resultado |
|---|---|
| `npx ng test --no-watch` | `Test Files 5 passed (5)`, `Tests 15 passed (15)` (antes dos specs da tarefa 3.0 aparecerem) |
| `npx ng build` | exit 0, `Prerendered 1 static route.` |
| `npm run format:check` | `All matched files use Prettier code style!` |
| `npx playwright test` | não rodou na porta 4300: `http://127.0.0.1:4300 is already used` (processo PID 18208, `node scripts/servidor-local.mjs`, que não é do revisor e não foi encerrado) |
| Mesma suíte, config cópia em porta 4312 (scratchpad), só `tema.spec.ts` e `esqueleto.spec.ts` | `11 passed` |
| Suíte inteira na porta 4312 | `15 passed`, `9 failed`; as 9 falhas são todas de `e2e/shell.spec.ts` (tarefa 3.0, fora do escopo) |
| `grep` por `_vitrine`, `Vitrine` e `Design system` em `dist/td-site/browser/main-*.js` | 0 ocorrências |

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| site/src/index.html | ⚠️ | 1 (crítico, junto com o build) |
| site/angular.json (não alterado; o problema vem do padrão de produção) | ❌ | 1 |
| site/src/styles/_temas.scss | ⚠️ | 1 |
| site/src/styles/_tokens.scss | ✅ | 0 |
| site/src/styles/_base.scss | ✅ | 0 |
| site/src/styles/_tipografia.scss | ✅ | 0 |
| site/src/app/core/theme.service.ts | ✅ | 0 |
| site/src/app/core/theme.service.spec.ts | ✅ | 1 (menor) |
| site/src/app/layout/theme-toggle/* | ✅ | 1 (menor) |
| site/src/app/shared/card/* | ⚠️ | 1 |
| site/src/app/shared/section-header/* | ✅ | 0 |
| site/src/app/features/vitrine/vitrine.page.ts | ✅ | 0 |
| site/src/app/app.routes.ts, app.ts, app.html, app.scss, app.spec.ts | ✅ | 0 |
| site/e2e/tema.spec.ts | ❌ | 2 |
| site/e2e/apoio/contraste.ts | ✅ | 0 |
| site/e2e/esqueleto.spec.ts | ✅ | 0 |
| tasks/prd-redesign-site/2_task_relatorio.md | ⚠️ | 2 |

## Issues Found

### 🔴 Critical Issues

**C1. O primeiro quadro sai claro para quem usa o sistema no escuro (RF3.4 falha)**

- Onde: `site/src/styles/_temas.scss:44-57`, `site/src/index.html:7-22` e `site/angular.json:42-56`. A configuração
  `production` não desliga `optimization.styles.inlineCritical`, que vem ligado por padrão.
- Evidência no build (`dist/td-site/browser/index.html`):
  - o `<style>` crítico inline contém só `:root{--cor-fundo:#f3f0e9;...;color-scheme:light}`;
  - as regras `data-theme=dark` e `prefers-color-scheme` não estão no CSS inline (`grep -c` dá `0`). Elas estão só em
    `styles-5IEAPDLS.css`;
  - esse arquivo é carregado com `<link rel="stylesheet" href="styles-5IEAPDLS.css" media="print" data-beasties-media="all">`
    e só vira `all` num script no fim do `<body>`.
- Evidência no navegador (Chrome, `colorScheme: 'dark'`, `styles-*.css` atrasado 1,5 s com `page.route`):
  - no `DOMContentLoaded`: `{"tema":"dark","fundo":"rgb(243, 240, 233)","texto":"rgb(11, 27, 51)"}`;
  - depois da rede ociosa: `"fundo":"rgb(4, 12, 24)"`;
  - print do quadro com o CSS retido:
    `C:\Users\x\AppData\Local\Temp\claude\C--Users-x\c2d395a3-a9d0-4cd7-90ab-6e2014903303\scratchpad\primeiro-quadro-escuro.png`
    mostra fundo bege, título azul-marinho e o ícone do sol;
  - sem atraso, no servidor local, a folha chega antes e o quadro sai certo. Por isso o defeito aparece em rede lenta,
    que é o caso real do celular.
- Por que o teste não pegou: `site/e2e/tema.spec.ts:6-15` só lê o **atributo** `data-theme`. Não lê a cor computada.
  O revert-check citado no relatório prova só que o script grava o atributo.
- Correção sugerida (decisão do executor; nenhuma foi testada nesta revisão):
  1. Desligar o inline de CSS crítico em `production`:
     `"optimization": { "scripts": true, "styles": { "minify": true, "inlineCritical": false }, "fonts": true }`.
     A folha de 3,27 kB passa a bloquear a pintura, o que é aceitável.
  2. Ou pôr os tokens dos dois temas num `<style>` inline no `src/index.html`, logo depois do script.
  3. Em qualquer opção, reforçar o E2E: com `page.route('**/styles-*.css')` retido, ler
     `getComputedStyle(document.body).backgroundColor` no `DOMContentLoaded`, nos dois esquemas. O teste precisa falhar
     no código atual (revert-check natural).

### 🟡 Major Issues

**M1. A borda do card de destaque no tema claro não tem 3:1**

- Onde: `site/src/app/shared/card/card.component.scss:13-16`. A regra usa `border-color: var(--cor-destaque)`, que é
  `#f6b50c` nos dois temas (`_temas.scss:11`).
- Medido com a fórmula de `e2e/apoio/contraste.ts`: `#f6b50c` sobre `#ffffff` (superfície) dá 1,821:1. Sobre `#f3f0e9`
  (fundo) dá 1,600:1. No escuro, sobre `#0a1c38`, dá 9,330:1.
- A borda é o que distingue a variante `destaque`. A tarefa pede pelo menos 3:1 em "bordas e ícones com significado".
  O par também não está em `PARES` (`e2e/tema.spec.ts:99-114`) nem na tabela do relatório (`2_task_relatorio.md:36`).
- Sugestão: no tema claro, criar um token de borda de destaque com `#8a5f00`, que é do original (`:404`) e dá 4,96:1
  sobre o fundo. Outra saída é registrar no relatório que a borda é decorativa, e a escolha passa a ser explícita.

**M2. O relatório afirma que não há piscar, e isso não vale no build de produção**

- `2_task_relatorio.md:13` diz "Script que evita o piscar".
- `2_task_relatorio.md:78` e `:91` tratam o E2E do "primeiro quadro" como prova do critério "Nenhum quadro inicial no
  tema errado".
- O C1 mostra o contrário. Corrigir o relatório junto com o C1.

### 🟢 Minor Issues

1. **A fonte vira inline no build e o primeiro `preconnect` fica sem uso.** O build de produção troca o `<link>` do
   Google Fonts (`src/index.html:28-33`) por `@font-face` inline (visto em `dist/td-site/browser/index.html`). Isso tem
   dois efeitos:
   - o `preconnect` para `fonts.googleapis.com` (`src/index.html:28`) não serve mais;
   - o build passa a depender de rede para baixar o CSS da fonte.

   O relatório não registra isso. Vale anotar para a tarefa 9.0, porque o CSP vai precisar de `font-src
   https://fonts.gstatic.com` e de hash para os `<style>` inline.
2. **`aria-pressed` fica errado até a hidratação.** O HTML pré-renderizado sai com `aria-pressed="false"` mesmo no
   escuro. A hidratação corrige o valor: no escuro, `"pressed":"true"` após `networkidle`. A janela é curta e o ícone
   já sai certo. Basta registrar como limitação conhecida.
3. **`site/src/app/core/theme.service.spec.ts:54-61`:** o `mockRestore()` fica fora de `try/finally` ou `afterEach`.
   Se uma asserção falhar, o espião de `Storage.prototype.setItem` vaza para os testes seguintes. Usar
   `vi.restoreAllMocks()` no `afterEach`.
4. **`2_task_relatorio.md:62`:** o relatório diz que `--cor-destaque-texto` claro dá 4,50:1 sobre `--cor-fundo-alt` e
   que "não deve ser usado" ali. Nada impede esse uso. O `SectionHeaderComponent`, que usa essa cor no rótulo
   (`section-header.component.scss:16`), vai ficar sobre `fundo-alt` em seções alternadas. O valor medido nesta revisão
   foi 4,500:1, que passa no limite exato e não deixa folga para arredondamento. O mesmo vale para `--cor-foco` claro
   sobre `fundo-alt` (4,500:1) e para `--cor-borda-forte` claro sobre `fundo-alt` (3,486:1, este com folga). Sugestão:
   incluir os pares `fundo-alt` em `PARES`, para o teste travar qualquer regressão.
5. **RF4.3 lista `#102a50` (`--navy-700`) e `#cf9400` (`--gold-deep`) como tokens** (`prd.md:91-92`), mas
   `_temas.scss` não os mapeia. Não há uso hoje, então basta mapeá-los quando a página inicial precisar.
6. **O E2E de contraste mede tokens e não pares realmente pintados** (`e2e/tema.spec.ts:116-146`). Por isso o M1
   passou. O axe planejado na techspec (`techspec.md:297`) cobre isso mais tarde.

## ✅ Positive Highlights

- A paleta foi conferida contra `original/index.html`. Todos os hex e `rgba` de `_temas.scss` existem no original
  (`:32-44` e `:380-470`). Nenhum arquivo da tarefa usa cor fixa fora de `_temas.scss`, conforme `grep` nos arquivos da
  tarefa.
- O nome acessível fixo com `aria-pressed` (`theme-toggle.component.html:4-5`) segue o padrão WAI-ARIA de toggle
  button. O desvio da tarefa está justificado e documentado, e o teste unitário cobre o nome fixo.
- O ícone segue `:host-context(html[data-theme='dark'])` (`theme-toggle.component.scss:32-40`). Esse CSS de componente
  vai no `<style ng-app-id>` do HTML pré-renderizado, então o ícone sai certo antes do JS. Há E2E com o bundle
  bloqueado (`e2e/tema.spec.ts:50-63`).
- A vitrine fica atrás de `ngDevMode` (`app.routes.ts:3-17`) e o bundle de produção sai sem ela, como verificado no
  `grep`. A explicação da troca de `isDevMode()` é boa.
- `ThemeService` (`core/theme.service.ts`):
  - lê o atributo já aplicado e grava só no navegador, em `try/catch`;
  - usa os mesmos valores `light`/`dark` do site antigo, então quem já escolheu um tema no site antigo mantém a
    escolha.
- O fallback sem JS via `@media (prefers-color-scheme: dark) { :root:not([data-theme]) }` é correto em especificidade
  (`_temas.scss:44-57`).
- Movimento reduzido: a regra global (`_base.scss:49-62`) e o E2E com `expect.poll` são estáveis. O relatório
  registra a instabilidade que existia e a correção.
- O alvo de 44 px está em token (`--alvo-minimo`) e foi medido no E2E. O piso de 14 px também está em token.
- Os componentes usam `OnPush`, `input()`, `host` no lugar de `@HostBinding`, e não há `any`.
- O relatório tem tabela de revert-check por teste, como a regra do usuário pede.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ⚠️ (código ok; a configuração do build anula o anti-flash) |
| TypeScript | ✅ |
| Testing | ⚠️ (o E2E do primeiro quadro não mede a cor pintada) |

## Recommendations

1. **(C1)** Garantir que as regras do tema escuro estejam disponíveis na primeira pintura. Desligue `inlineCritical`
   ou ponha os tokens inline no `index.html`. Depois escreva o E2E com o CSS retido, mostre que ele falha no código
   atual e que passa depois da correção.
2. **(M1)** Decidir a borda do card de destaque no tema claro e pôr o par no teste de contraste.
3. **(M2)** Atualizar o relatório. Inclua também a fonte inline e a dependência de rede no build.
4. **(Menores)** Adicionar `vi.restoreAllMocks()` e os pares `fundo-alt` no teste de contraste.

## Verdict

**CHANGES REQUESTED.** O código da tarefa é limpo e bem testado na unidade. O critério central da tarefa, porém,
falha no build de produção: "nenhum quadro inicial no tema errado" (RF3.4). A falha foi reproduzida no navegador com o
CSS atrasado. Corrigir o C1 e reforçar o E2E. Depois tratar o M1 e o M2. Fazer nova revisão em seguida.

### Como reproduzir o C1

```js
// Playwright, contra o build servido por scripts/servidor-local.mjs
const ctx = await browser.newContext({ colorScheme: 'dark' });
const page = await ctx.newPage();
await page.route('**/styles-*.css', async (r) => {
  await new Promise((ok) => setTimeout(ok, 1500));
  await r.continue();
});
await page.addInitScript(() => {
  document.addEventListener('DOMContentLoaded', () => {
    (window as any).fundo = getComputedStyle(document.body).backgroundColor;
  });
});
await page.goto('/');
// Atual: "rgb(243, 240, 233)" (claro). Esperado: "rgb(4, 12, 24)".
console.log(await page.evaluate(() => (window as any).fundo));
```

---

## 2ª revisão (só os achados da 1ª)

**Data**: 2026-12-29
**Status**: APPROVED WITH OBSERVATIONS

### Validação executada pelo revisor

| Comando | Resultado |
|---|---|
| `npx ng build` | exit 0, `Prerendered 6 static routes.` |
| `dist/td-site/browser/index.html` | `<link rel="stylesheet" href="styles-I47YXJ5L.css">` sem `media`; `data-beasties` aparece 0 vezes |
| `npx playwright test` (porta 4300 livre) | `25 passed (9.1s)` |
| `npx playwright test e2e/tema.spec.ts -g "atrasada" --repeat-each=5` | `5 passed` |
| `npm run format:check` | `All matched files use Prettier code style!` |
| `npx ng test --no-watch` | `1 failed, 31 passed (32)` |

Sobre a falha do `ng test`: ela é de `src/app/shared/whatsapp.spec.ts:30`, da tarefa 3.0, que está em andamento na
mesma árvore.

- Esperado: `"...gostaria de falar sobre Gestão Documental."`
- Recebido: `"...gostaria de agendar uma conversa."`

Rodei duas vezes, e as duas falharam igual. Isso diverge dos "32 passed" do coordenador. Provavelmente a árvore mudou
entre as execuções; é suposição, não verificada. Nenhum spec da tarefa 2.0 falhou.

### Achados

| Achado | Situação | Evidência |
|---|---|---|
| **C1** primeiro quadro claro no escuro | ✅ Resolvido | Ver abaixo |
| **M1** borda do card de destaque | ✅ Resolvido | Ver abaixo |
| **M2** relatório | ✅ Resolvido | Ver abaixo |
| Menor 3 (espião vazando) | ✅ Resolvido | `theme.service.spec.ts:15-17` chama `vi.restoreAllMocks()` no `afterEach` |
| Menor 4 (pares sobre `fundo-alt`) | ✅ Resolvido | Entraram em `PARES` (`e2e/tema.spec.ts:134`, `:139`, `:144`) |
| Menores 1, 2 e 5 | Registrados no relatório sem mudança | Aceitável |

**C1.** A correção está em `site/angular.json`, na configuração `production`:
`"styles": { "minify": true, "inlineCritical": false }`. A folha de estilos volta a bloquear a primeira pintura, como
mostra o `dist`.

O E2E novo fica em `e2e/tema.spec.ts:34-56`. Ele atrasa o `styles-*.css` em 1,5 s e lê o fundo do `body` no primeiro
`requestAnimationFrame`. Esse teste não tem falso positivo. Se o `body` ainda não existir, o callback lança erro, o
valor fica indefinido e o `expect.poll` estoura o prazo. Logo o teste falha, nunca passa por engano.

Não refiz o revert-check deste teste: precisaria de um build sem a correção, e não alterei código. Há duas bases para
aceitar a correção:

- o "antes: `Received "rgb(243, 240, 233)"`" do relatório, feito pelo executor;
- a minha medição da 1ª revisão, com o mesmo atraso de 1,5 s, que deu `rgb(243, 240, 233)` no `DOMContentLoaded`.

**M1.** O token `--cor-borda-destaque` está em `_temas.scss`: `#8a5f00` no claro (`:18`) e `#f6b50c` no escuro
(`:38`). O `card.component.scss:15` usa esse token. Contraste medido pelo revisor:

| Tema | Cor | Sobre a superfície | Sobre o fundo |
|---|---|---|---|
| Claro | `#8a5f00` | 5,649:1 | 4,963:1 |
| Escuro | `#f6b50c` | 9,330:1 | 10,769:1 |

Os dois pares estão em `PARES` (`e2e/tema.spec.ts:140-141`). `#8a5f00` é cor do original (`:404`), então a paleta não
muda. O revert-check com `#f6b50c` de volta é do executor; não o refiz.

**M2.** O relatório ganhou a seção "Correções depois do `task-reviewer`" (`2_task_relatorio.md:113-135`). Nela, a
prova de "não pisca" passa a ser a cor pintada, e o custo da correção (CSS bloqueante) fica como decisão.

### Observações que sobram (🟢, não bloqueiam)

1. **`2_task_relatorio.md:13`** ainda credita ao script o "evita o piscar". Hoje o efeito depende do script e também
   de `inlineCritical: false`. Vale citar os dois.
2. **`src/index.html:28`**: o `preconnect` para `fonts.googleapis.com` segue sem uso, porque o CSS da fonte vai inline
   no build.
3. **`--cor-destaque-texto` e `--cor-foco` claros sobre `fundo-alt`** dão 4,500:1. O teste trava regressão, mas não
   há folga.
4. **`site/angular.json` fica fora do `format:check`.** O `prettier --check angular.json` acusa estilo. A versão do
   `HEAD` também acusava, então não é regressão desta tarefa.

### Veredito da 2ª revisão

**APPROVED WITH OBSERVATIONS.** O crítico e os dois maiores foram corrigidos, com evidência no `dist` e E2E verdes.
O teste de cor pintada fecha a lacuna que deixou o C1 passar. As observações acima podem ser tratadas junto com a
tarefa 3.0 ou a 10.0. Antes do commit, a falha em `whatsapp.spec.ts` (tarefa 3.0) precisa estar resolvida ou fora do
commit da 2.0.
