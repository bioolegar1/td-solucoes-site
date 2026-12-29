# Review: Task 7.0 - Formulário de contato ligado à função

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 7_task.md
**Task Type**: Frontend
**Status**: APPROVED WITH OBSERVATIONS (2ª revisão). Na 1ª revisão: CHANGES REQUESTED.

## 2ª revisão (2026-12-29)

### Comandos rodados nesta revisão (em `site/`)

| Comando | Resultado |
|---|---|
| `npx ng test --no-watch` | `Test Files 16 passed (16)`, `Tests 89 passed (89)` |
| `npx vitest run --config vitest.api.config.ts` | `Test Files 4 passed (4)`, `Tests 56 passed (56)` |
| `npx tsc -p tsconfig.api.json` | exit 0 |
| `npm run format:check` | exit 0 |
| `npx playwright test` (porta 4300, faz o `ng build`) | `70 passed (59.3s)`; `altura light/dark: {"conteudo":5204,"pagina":5895}` |
| `grep -i "zod\|ZodError"` e `grep -i "RESEND\|process.env\|CONTATO_DESTINO"` em `dist/td-site/browser/*.js` | nada (exit 1 nos dois) |

A porta 4200 não foi usada. O código não foi alterado.

### Situação dos achados da 1ª revisão

| Achado | Situação | Base |
|---|---|---|
| **M1.** E-mail diferente do schema; 400 sem saída | ✅ Resolvido | ver abaixo |
| **M2.** `decorridoMs` sem teste de valor | ⚠️ **Parcial** | ver abaixo |
| m1. `set`/`reset` frágil | ✅ | `contato.component.ts:174-179`: `reset(undefined, { emitEvent: false })` e um `set` só |
| m2. cast `as AbstractControl` | ✅ | `contato.component.ts:51-54` usa `FORMATO_EMAIL.test(v)` |
| m3. `disabled` tirava o foco | ✅ | `contato.component.html:135` usa `aria-disabled`; trava em `contato.component.ts:149`; estilo em `_botoes.scss:40-41` |
| m4. sem `aria-required` | ✅ | `contato.component.html:26, 62, 107`; teste `contato.component.spec.ts:129-136` |
| m5. FAB sobre a seta do Assunto | registrado | `7_task_relatorio.md`, seção "Fica registrado" |
| m6. flag duplicada | ✅ | `tsconfig.api.json` sem `allowImportingTsExtensions`; o `tsc` continua limpo. Vercel segue como suposição registrada |
| m7. nova aba sem teste | ✅ | `contato.component.spec.ts:138-150` (`target`, `rel`, "(abre em nova aba)") |
| m8. axe só com os erros de validação | ✅ (com ressalva n2) | `e2e/contato.spec.ts:142-156` |

**M1, resolvido.** Os quatro pontos têm base:

- **Mesma regra nos dois lados:** `FORMATO_EMAIL` (`contato.regras.ts:41-42`) é usado pelo schema
  (`contato.schema.ts:24`, `z.email({ pattern: FORMATO_EMAIL })`) e pela tela (`contato.component.ts:53`).
- **Aviso se o zod mudar:** `contato.regras.spec.ts:7-10` compara `source` e `flags` com `regexes.email` de
  `zod/v4/core`.
- **Prova contra a função real:** repeti a prova da 1ª revisão contra a função do `servidor-local.mjs`, sem rota
  falsa, na porta 4310. Com `ana@empresa`, a tela não chama a API e marca o campo:

  ```
  STATUS Confira os campos destacados.
  RESP []
  INVALIDOS 1
  ```

  Na 1ª revisão, o mesmo envio dava `RESP ["400 …campos:[\"email\"]"]` e `INVALIDOS 0`.
- **400 com saída:** o 400 com a tela válida agora mostra a própria mensagem e o WhatsApp
  (`contato.component.html:154-160`). Isso está coberto no componente (`spec.ts:114-127`) e no E2E
  (`e2e/contato.spec.ts:36`).
- **Zod fora do bundle:** o `grep` no `dist` continua sem achar nada.

Uma ressalva: o caso `it.each` de `contato.regras.spec.ts:12-26` também roda o `contatoSchema`, que agora usa a
mesma `FORMATO_EMAIL`. Essa metade do teste é circular. Quem protege contra divergência é a comparação de `source`
nas linhas 7-10, e ela basta.

**M2, parcial.** O teste novo (`contato.component.spec.ts:98-112`) cobre só o ramo de reserva, para quando não
existe `IntersectionObserver` (`contato.component.ts:122-124`). Ele não cobre o ramo que os navegadores usam
(`:126-133`). A base:

- **O ambiente de teste não tem o observador:** o `angular.json:82-83` usa `@angular/build:unit-test` com o
  ambiente padrão, e o `jsdom` 31.3.0 está instalado. O `grep -rl "IntersectionObserver" node_modules/jsdom/lib` não
  acha nada.
- **Com isso, o teste passa pelo ramo de reserva:** no teste, `typeof IntersectionObserver === 'undefined'` e o
  `TestBed.tick()` cai na linha 123.
- **Nenhum E2E confere o valor:** o `grep "IntersectionObserver\|decorridoMs" e2e/*.ts` não acha nada.

Resultado: se alguém tirar a linha 128 (`this.inicio = performance.now()` dentro do observador), os navegadores
voltam a mandar `decorridoMs: 0`. Todo envio cai na armadilha com 200 falso, e todos os testes continuam passando.

O revert-check do relatório ("sem marcar o início: 1 failed") só vale para o ramo de reserva. Não refiz esse
revert-check, porque isso exigiria alterar o código. O que afirmo acima vem da leitura do código e do `jsdom`
instalado.

Hoje o ramo do observador funciona. Na prova da 1ª revisão, com a seção na tela e 3,5 s de espera, o corpo levou
`decorridoMs: 3432`.

### Achados que continuam abertos

**🟡 M2 residual: falta um teste do ramo do `IntersectionObserver`.** Linhas: `contato.component.ts:126-133` e
`e2e/contato.spec.ts`.

Sugestão: um E2E que role até `#contato`, avance o relógio (`page.clock`, ou uma espera de pouco mais de 3 s) e
confira `pedidos[0].decorridoMs >= 3000`. O revert-check é tirar a linha 128.

Outra opção é um teste de componente com um `IntersectionObserver` falso em `globalThis`, que chame o callback com
`isIntersecting: true`.

**🟢 n1. `contato.component.html:156`:** a mensagem do 400 diz "Confira o e-mail informado". Com as regras iguais,
o 400 pode vir de qualquer campo, e a função manda `campos` na resposta. Um texto que não cite o e-mail, ou que use
os `campos`, seria mais exato.

**🟢 n2. `e2e/contato.spec.ts:142-156`:** o axe nos estados de resultado roda só no tema padrão, porque usa
`page.goto` e não `abrirNoTema`. O estado do 400, que também tem link vermelho, fica de fora. O contraste de
`--cor-erro` nos dois temas está coberto pelo `tema.spec.ts`.

**Meta O1:** continua em 5.895 de 5.908 px. As correções não mudaram a altura.

### Veredito da 2ª revisão

**APPROVED WITH OBSERVATIONS.**

- **Resolvidos:** M1 e 7 dos menores, com evidência. O m5 ficou registrado no relatório.
- **M2 residual:** a lacuna original continua no ramo que o navegador usa (`IntersectionObserver`). Recomendo fechar
  antes do commit com um E2E de `decorridoMs >= 3000` e o revert-check da linha 128. A correção é pequena.
- **n1 e n2:** opcionais.

---

## 1ª revisão (histórico)

## Summary

A seção de contato está bem feita: campos e textos de `original/index.html:824-884`, os 4 estados, o botão bloqueado
com "Enviando…", o erro ligado ao campo por `aria-describedby`, o foco no primeiro erro, a armadilha, o link da
política e os alvos de 44 px e 16 px. O zod e as chaves ficaram fora do bundle. Todos os comandos passaram, e os
números batem com o relatório.

Há dois problemas médios. O primeiro é que a validação de e-mail da tela **não é igual** à do schema. Um e-mail sem
domínio de topo (`ana@empresa`) passa na tela e volta 400 da função real. Nesse caso a tela diz "Confira os campos
destacados.", mas nenhum campo fica destacado e não aparece o WhatsApp. O segundo é que nenhum teste confere o valor
de `decorridoMs`. Se esse valor voltar 0 por uma regressão, todo envio cai na armadilha e recebe um 200 falso, e
nenhum teste quebra.

## Comandos rodados nesta revisão (em `site/`)

| Comando | Resultado |
|---|---|
| `npx ng test --no-watch` | `Test Files 16 passed (16)`, `Tests 82 passed (82)` |
| `npx vitest run --config vitest.api.config.ts` | `Tests 49 passed (49)` |
| `npx tsc -p tsconfig.api.json` | exit 0 |
| `npx ng build` | ok, `Prerendered 6 static routes.`, `main` 314,48 kB, `home-page` 81,32 kB |
| `npm run format:check` | exit 0 |
| `npx playwright test` (porta 4300) | `68 passed (41.8s)` |
| `npx playwright test e2e/home.spec.ts` | `altura light: {"conteudo":5204,"pagina":5895}` e o mesmo no dark; `21 passed` |
| `grep -i "zod\|ZodError\|$ZodType" dist/td-site/browser/*.js` | nada (exit 1) |
| `grep -i "RESEND\|re_…\|process.env\|CONTATO_DESTINO" dist/td-site/browser/*.js` | nada (exit 1) |

A porta 4200 não foi usada. As provas extras usaram um config temporário do Playwright, fora do repositório, na
porta 4310. O código do projeto não foi alterado.

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| `site/api/_lib/contato.regras.ts` | ✅ | 0 |
| `site/api/_lib/contato.schema.ts` | ✅ | 0 |
| `site/api/contato.ts` | ✅ | 0 |
| `site/src/app/core/contato.service.ts` | ✅ | 0 |
| `site/src/app/core/contato.service.spec.ts` | ✅ | 0 |
| `site/src/app/features/home/contato/contato.component.ts` | ⚠️ | 3 |
| `site/src/app/features/home/contato/contato.component.html` | ⚠️ | 3 |
| `site/src/app/features/home/contato/contato.component.scss` | ✅ | 0 |
| `site/src/app/features/home/contato/contato.component.spec.ts` | ⚠️ | 2 |
| `site/src/app/features/home/home.page.ts` | ✅ | 0 |
| `site/src/app/app.config.ts` | ✅ | 0 |
| `site/tsconfig.json` | ⚠️ | 1 |
| `site/src/styles/_temas.scss` | ✅ | 0 |
| `site/src/styles/_botoes.scss` | ✅ | 0 |
| `site/e2e/contato.spec.ts` | ⚠️ | 1 |
| `site/e2e/apoio/medidas.ts` | ✅ | 0 |
| `site/e2e/tema.spec.ts` | ✅ | 0 |
| `tasks/prd-redesign-site/7_task_relatorio.md` | ⚠️ | 2 |

## Issues Found

### 🔴 Critical Issues

No critical issues found.

### 🟡 Major Issues

**M1. A validação de e-mail da tela é diferente da do schema, e o 400 deixa a pessoa sem saída.**
`contato.component.ts:50-53`, `contato.component.html:144-146`

O requisito da tarefa é "Validações iguais ao schema da 6.0". A tela usa `Validators.email` do Angular, e a função
usa `z.email()` (`contato.schema.ts:19`). Comparei as duas regras rodando a regex de
`@angular/forms/fesm2022/forms.mjs` e o `z.email()` do `node_modules`:

```
"ana@empresa"     angular: true  zod: false
"a@b.c"           angular: true  zod: false
"ana@exemplo.com" angular: true  zod: true
```

Depois enviei pela tela, contra a função real do `servidor-local.mjs`, sem rota falsa, esperando 3,5 s antes:

```
RESP ["400 {\"erro\":\"dados_invalidos\",\"campos\":[\"email\"]}"]
STATUS Confira os campos destacados.
INVALIDOS 0
```

O efeito é este:

- **Erro que a tela não mostra:** a tela diz "Confira os campos destacados.", mas nenhum campo tem `aria-invalid`.
- **Campos ignorados:** a função devolve `campos: ["email"]`, e o `ContatoService` descarta essa lista.
- **Sem saída:** o estado `invalido` não mostra o WhatsApp (RF2.5). A mensagem de erro do e-mail pede o formato
  `nome@empresa.com.br`, mas a tela aceita `ana@empresa`.

O E2E de 400 passa porque a rota falsa devolve 400 para dados que a tela já considera válidos. Ele confere o
texto, mas não confere se algum campo ficou destacado.

Correção sugerida (em ordem de preferência):

1. **Mesma regra de e-mail:** colocar em `contato.regras.ts` a mesma regra do zod, sem a biblioteca (por exemplo, a
   regex `z.regexes.email` copiada, com um teste em `vitest api` que compare as duas regras numa lista de casos). O
   validador do formulário passa a usar essa regra.
2. **Mensagem do 400 sem campo marcado:** se o 400 chegar e nenhum campo estiver marcado na tela, trocar a mensagem
   por uma que não fale em "campos destacados". Também dá para usar os `campos` da resposta e mostrar o WhatsApp.

**M2. Nenhum teste confere o valor de `decorridoMs`.**
`contato.component.spec.ts:117`, `contato.component.ts:163`

O teste de componente confere só `typeof decorridoMs === 'number'`. Os E2E usam `toMatchObject` sem esse campo. Pelo
código, se `inicio` ficar `null` (o `IntersectionObserver` não dispara ou a linha 124 é removida), a conta da linha
163 dá `performance.now() - performance.now() = 0`. Pela techspec (item 5 da função), `decorridoMs < 3000` devolve um
200 falso. A pessoa veria "Mensagem enviada!", e nenhum e-mail sairia. Todos os testes atuais continuariam passando.

Hoje o valor está certo. Na prova extra, com a seção na tela e 3,5 s de espera, o corpo levou `"decorridoMs":3432`.
Falta um teste que quebre se ele voltar a 0. Duas opções:

- **E2E:** `page.clock`, ou uma espera depois de rolar até `#contato`, e conferir `decorridoMs >= 3000`.
- **Unitário:** `vi.spyOn(performance, 'now')` com o `IntersectionObserver` simulado, e conferir o valor.

O teste precisa do revert-check: tirar a linha 124 e mostrar a falha.

### 🟢 Minor Issues

1. **`contato.component.ts:169-175`**: `estado.set(resultado)` antes do `form.reset()` não serve para nada. O
   `reset` dispara o `valueChanges` (linha 132), que põe `pronto`, e a linha 174 põe `enviado` de novo. Funciona, mas
   depende da ordem. É mais claro resetar primeiro e definir o estado uma vez só, ou usar `reset(undefined, { emitEvent: false })`.
2. **`contato.component.ts:52`**: `Validators.email({ value: v } as AbstractControl)` usa um cast para fingir que é
   um controle. Isso some com a correção de M1.
3. **`contato.component.html:129`**: o botão fica `disabled` enquanto tem o foco (envio pelo Enter). O foco cai no
   `body` e não volta quando o resultado chega. O anúncio em `role="status"` cobre o leitor de tela, mas quem usa o
   teclado perde o lugar. Sugestão: depois do resultado, devolver o foco ao botão. Ou usar `aria-disabled` com a
   trava `if (this.enviando()) return`, que já existe, em vez de `disabled`.
4. **`contato.component.html:24, 59, 103`**: o "(obrigatório)" está no texto do rótulo, o que basta para o leitor
   de tela. Falta `aria-required="true"` (ou `required` junto com o `novalidate`, que já existe), que alguns leitores
   anunciam de forma padronizada.
5. **`evidencias/7/contato-erros-light-390.png`**: na largura de 390, o botão flutuante do WhatsApp cobre a ponta
   direita do `select` de assunto, onde fica a seta. A sobreposição é parcial, então não viola o 2.4.11, mas fica
   feia. Vale conferir na 8.0/10.0 se o FAB deve sumir quando o formulário está na tela, ou se o formulário precisa
   de uma margem.
6. **`site/tsconfig.json:15-20`**: as flags estão no `tsconfig.json` base, então `src/` também pode importar com
   `.ts`, e isso não é preciso. `tsconfig.api.json:6` repete `allowImportingTsExtensions`, que agora é redundante.
   No build do Angular, que usa esbuild, `rewriteRelativeImportExtensions` não tem efeito: o build e os 82 testes
   passaram. **Suposição não verificada:** o efeito no build da Vercel (6.4). Ele precisa ser conferido no primeiro
   deploy.
7. **Testes de nova aba**: nenhum teste confere `target="_blank"`, `rel` ou o texto "(abre em nova aba)" do link do
   WhatsApp (`contato.component.html:150-151, 158-159`).
8. **`e2e/contato.spec.ts:114-139`**: o axe e a medida de alvos rodam só com os erros na tela. Os estados `limite`
   e `erro` (link vermelho dentro do `role=status`) não passam pelo axe. O contraste de `--cor-erro` está coberto
   pelo `tema.spec.ts`, mas o alvo de 44 px do link nesses estados não está.

## Aderência à tarefa

| Requisito | Situação | Base |
|---|---|---|
| Campos e obrigatórios de `original/index.html:844-878`, assunto mapeado para `Assunto` | ✅ | `original/index.html:845-877` × `contato.component.html`; `contato.regras.ts:18-25` |
| Validações iguais ao schema, sem copiar à mão | ⚠️ | limites vêm de `LIMITES` e o `trim` bate; **o e-mail diverge** (M1) |
| Erro junto do campo, `aria-describedby`, anúncio, foco no primeiro erro | ✅ | `contato.component.html:30-35`; `contato.component.ts:179-182`; E2E `toHaveAccessibleDescription` |
| Armadilha `website` com `tabindex=-1`, `aria-hidden`, `autocomplete=off`; `decorridoMs` | ✅ | `contato.component.html:116-126`; prova extra `decorridoMs: 3432` |
| `ContatoService` como na techspec; botão bloqueado com "Enviando…" | ✅ | `contato.service.ts:13-20` igual a `techspec.md:95-102` |
| `role="status"`/`aria-live`; WhatsApp em `limite` e `erro` com `whatsappUrl('contato')` | ✅ | `contato.component.html:137-163`; `contato.component.ts:96` |
| Link da política ao lado do envio (RF8.2) | ✅ | `contato.component.html:132-134` |
| `provideHttpClient(withFetch())` | ✅ | `app.config.ts:17` |
| Campos ≥ 44 px e texto ≥ 16 px | ✅ | `contato.component.scss:68-80`; E2E a 320 nos dois temas passou |
| Clique duplo com uma requisição | ✅ | E2E `dblclick` com atraso de 500 ms, `pedidos.toHaveLength(1)` |

## Segurança

- **Armadilha:** o campo `website` fica fora da tela (`contato.component.scss:27-33`), fora do teclado e dentro de
  `aria-hidden`. O E2E do teclado prova que o Tab pula o campo e chega ao botão. A decisão de usar `decorridoMs` (2ª
  revisão da 6.0) foi seguida.
- **Bundle:** o `grep` não achou zod nem chave. O site importa do schema só `import type { ContatoRequest }`
  (`contato.service.ts:4`, `contato.component.ts:21`) e, de `contato.regras.ts`, só valores sem dependência. O
  `enviar-contato.ts`, que usa o Resend, não entra.
- **HTML pré-renderizado:** os campos saem com `name` (`grep` no `dist/td-site/browser/index.html`), e o `<form>`
  não tem `action`.

## A cor de erro derivada

- **Claro:** `#a8322a`. O `tema.spec.ts` passou com os pares `--cor-erro` em `--cor-superficie` e `--cor-fundo`
  (mínimo 4,5). O relatório diz 6,66:1 e 5,85:1.
- **Escuro:** `#ffb3ab`, com 9,94:1 na superfície e 11,47:1 no fundo, lidos na saída do E2E.
- **Origem:** o tom é coerente com o vermelho do original, e a derivação está comentada em `_temas.scss:20-22`.

## A margem da meta O1

- **Medida:** 5.895 px no E2E, nos dois temas, para a meta de 5.908. Sobram **13 px**.
- **Teste:** o `home.spec.ts` já quebra se passar da meta, então o risco está vigiado.
- **Próximas tarefas:**
  - a 8.0 mexe em outras páginas;
  - a 9.0 traz o aviso de cookies, que é uma camada sobre a página e não deve somar altura;
  - qualquer link novo no rodapé da página inicial (por exemplo, "preferências de cookies") pode estourar a meta.
- **Recomendação:** registrar no `tasks.md`/techspec que a página inicial está "congelada" em altura, e que a
  10.0 mede de novo.

## O relatório bate com o código?

**Sim, quase tudo:**

- **Contagens e altura:** as contagens (82, 49, 68) e a altura de 5.895 px no E2E batem com o que rodei.
- **Bundle:** o `grep` do zod bate.
- **Mensagens:** as mensagens dos estados batem com `contato.component.html`.
- **Textos do original:** as decisões sobre "1 dia útil" e "Atendimento remoto ou híbrido" batem com
  `original/index.html:832-834` e com o código.

**Ressalvas:**

1. **Promessa sem base:** o relatório diz que as validações são as do schema. Para o e-mail, isso não vale (M1).
2. **Teste antes do código:** o relatório diz que os testes de componente "passaram já na primeira execução". A
   regra da tarefa pede o teste escrito antes, falhando sem a mudança. Os revert-checks compensam isso, mas o da
   trava de clique duplo só cita o E2E. Pelo código, o teste unitário "enviar de novo enquanto envia"
   (`contato.component.spec.ts:125-133`) também deveria falhar sem a trava, e o relatório não diz isso. **Não refiz
   os revert-checks**, porque isso exigiria alterar o código.
3. **Prints:** `evidencias/7/` só tem o estado de erros de validação. Faltam prints dos estados `enviado`, `limite`
   e `erro`.

## ✅ Positive Highlights

- **Regras sem zod:** `contato.regras.ts` tira a duplicação de limites sem levar o zod ao navegador, e o `grep` no
  `dist` prova isso.
- **Constante única:** `TEMPO_MINIMO_MS` agora mora num lugar só (`contato.regras.ts:36`), e a função o importa.
- **Validação sobre o texto aparado:** isso evita a mensagem de "só espaços". O teste cobre o caso.
- **Acessibilidade bem feita:**
  - "(obrigatório)" visível;
  - `aria-invalid` + `aria-describedby` só quando há erro;
  - foco na ordem da tela;
  - "(abre em nova aba)" para leitor de tela;
  - `autocomplete` certo em cada campo.
- **E2E com API falsa:** conta as requisições, cobre os 4 estados, o clique duplo com atraso, o teclado, os dois
  temas a 320 px e o axe.
- **`IntersectionObserver` dentro de `afterNextRender`:** respeita a regra do prerender da techspec.
- **Ajuste de `medidas.ts`:** ignorar `aria-hidden` está justificado e é estreito.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ✅ (standalone, OnPush, signals, `inject()`, Reactive Forms tipados com `nonNullable`, `takeUntilDestroyed`) |
| TypeScript | ⚠️ (sem `any` no código de produção; cast em `contato.component.ts:52`; flags do tsconfig mais largas que o preciso) |
| Testing | ⚠️ (bons testes de estado e de acessibilidade; falta o teste de `decorridoMs` (M2) e o de e-mail divergente (M1)) |

## Recommendations

1. **(M1)** Usar no formulário a mesma regra de e-mail do `z.email()`, colocando-a em `contato.regras.ts`, com um
   teste que compare as duas regras. Tratar o 400 sem campo marcado com outra mensagem, ou com os `campos` da
   resposta e o WhatsApp. Teste com revert-check: `ana@empresa` não pode chamar a API.
2. **(M2)** Teste que confira `decorridoMs >= 3000` depois de esperar com a seção na tela, com revert-check
   (tirar `contato.component.ts:124`).
3. Devolver o foco ao botão depois do resultado (minor 3) e acrescentar `aria-required` (minor 4).
4. Simplificar o `subscribe` do envio (minor 1).
5. Restringir `allowImportingTsExtensions`/`rewriteRelativeImportExtensions` ao que precisa, ou documentar por que
   ficam no base. Tirar a duplicata de `tsconfig.api.json`. Conferir o build da Vercel na 6.4.
6. Acrescentar ao relatório os prints dos estados de resultado e o revert-check unitário da trava de clique duplo.
7. Registrar o "congelamento" de altura da página inicial (13 px de margem).

## Verdict

**CHANGES REQUESTED.** Não há nada crítico, e a maior parte da tarefa está correta e bem testada. Mas há dois
problemas médios, com evidência real:

- **M1:** a tela aceita um e-mail que a função recusa, e o resultado é uma mensagem que aponta campos que não estão
  destacados, sem o WhatsApp.
- **M2:** o campo que decide se um envio é tratado como robô não tem teste do valor.

As duas correções são pequenas. Depois delas, rodar de novo `ng test`, `vitest api`, `ng build` e `playwright` na
4300, e mostrar os revert-checks novos no relatório.
