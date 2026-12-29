# Review: Task 8.0 - Páginas de serviço, política de privacidade e 404

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 8_task.md
**Task Type**: Frontend
**Status**: APPROVED WITH OBSERVATIONS (2ª revisão; a 1ª, mais abaixo, foi CHANGES REQUESTED)

## 2ª revisão (2026-12-29)

### Evidências (rodadas em `site/`)

| Comando | Resultado |
|---|---|
| `npx ng test --no-watch` | `Test Files 18 passed (18)`, `Tests 98 passed (98)` |
| `npm run format:check` | `All matched files use Prettier code style!`, `format exit 0` |
| `npx playwright test` | `92 passed (1.3m)` |
| `dist/td-site/browser/404.html` | `<meta name="robots" content="noindex">`, 1 `<h1>`, contém `app-card` |
| `dist/.../politica-de-privacidade/index.html` | 1 `<h1>` |

Console do Chrome, com o servidor local na porta 4301 (a 4200 não foi tocada; o servidor foi encerrado no fim):

- `/servicos/nao-existe` e `/pagina-que-nao-existe`: status 404, H1 "Página não encontrada", `noindex`, sem
  canonical.
- O console mostra só `Failed to load resource ... 404`, que é o próprio documento.
- Não há erro de hidratação.

### Conferência de cada achado

**M1 — corrigido.** `politica.page.html:57-61`.

- O "só" saiu.
- O texto agora diz que, com aceite, o GA grava os cookies dele.
- O relatório marca "Conferir de novo na 9.0" (`8_task_relatorio.md:109`).

**M2 — corrigido.**

- A política tem 5 `app-section-header` (`:5,13,26,51,65`) e os destinatários estão num `app-card` (`:27-47`).
- O cabeçalho sem `rotulo` não gera `<p>` vazio, porque o `@if` está em `section-header.component.html:1`. Cada
  `app-section-header` gera um `h2`, então o H1 continua único.
- A 404 usa `app-card` (`nao-encontrada.page.ts:18-26`).
- O teste novo está em `politica.page.spec.ts:56-61`.

**M3 — corrigido.** `politica.page.spec.ts:25-32,49`.

- O teste exige a frase inteira: `` `é ${razaoSocial} (${nome}), CNPJ ${cnpj}.` ``.
- Sem o `{{ empresa.cnpj }}`, o texto vira "CNPJ ." e o teste falha. Isso bate com o revert-check informado. Eu
  conferi lendo o código, sem rodar.
- O prazo de guarda é conferido do mesmo jeito.

**m4 — corrigido.** `whatsapp.ts:6` ganhou `'nao-encontrada'`, e `nao-encontrada.page.ts:45` usa essa origem.

**m5 — corrigido.** `politica.page.html:15`: "nome, e-mail, assunto e mensagem (obrigatórios)". Isso bate com
`contato.schema.ts:26`.

**m6 — corrigido.** `politica.page.html:33-34`.

**m7 — corrigido.** `8_task_relatorio.md:119-123`.

**m8 — corrigido.** `servicos.spec.ts`, no bloco "ligação dos serviços com as dores": exige exatamente 1 dor por
serviço.

**m9 — corrigido.** `paginas.spec.ts:72`.

**m1, m2, m3 — registrados.** Estão em `8_task_relatorio.md:125-131`.

### Observações que ficam (todas 🟢 minor, nenhuma bloqueia)

**o1. A política descreve um comportamento que ainda não existe.** `politica.page.html:59-60`.

A frase "que você apaga recusando no aviso de cookies" só vale se a 9.0 configurar o vanilla-cookieconsent para
apagar os cookies `_ga` quando o visitante recusa (`autoClear`). O `9_task.md` não cita isso. A pendência "conferir
na 9.0" já cobre o caso, mas vale escrever lá esse requisito.

**o2. Risco de `/404` entrar no sitemap.**

- O `9_task.md:81` pede um `sitemap.xml` com "as 7 URLs (início, 4 serviços, política…)". Essa lista soma 6.
- O build agora pré-renderiza 7 rotas, e a 7ª é `/404`.
- O relatório registra m2 "para a 10.0" (`8_task_relatorio.md:125`), mas o texto do item fala em "sitemap da 9.0"
  (`:130`).
- Corrigir o `9_task.md:81` para 6 URLs, sem `/404`.

**o3. Nenhum teste unitário confere o card da 404.** O `app-card` da 404 só aparece no HTML do build, que eu
conferi por grep. Isso é aceitável: o E2E de medidas já cobre a página.

**o4. O teste do controlador não pega troca de lugar entre campos.** Enquanto os dados forem todos `PENDENTE`,
trocar a razão social com o CNPJ não faz o teste falhar. Esse é o limite natural do dado pendente. A 10.0 bloqueia
`PENDENTE` no build.

### Veredito da 2ª revisão

**APPROVED WITH OBSERVATIONS.** Os três major foram corrigidos e conferidos no código:

- M1: o texto da política sobre o navegador ficou fiel ao que o site vai fazer com o GA4.
- M2: a política e a 404 usam os componentes pedidos.
- M3: o teste do controlador agora falha sem o dado.

Os minor m4-m9 também foram corrigidos, e m1-m3 estão registrados. Os testes passam: 98 unitários, 92 E2E e format
com exit 0.

Antes da 9.0, levar o1 e o2 para o `9_task.md`. Os revert-checks informados não foram refeitos; o de M3 foi conferido
lendo o código.

---

## 1ª revisão (histórico)

**Status da 1ª revisão**: CHANGES REQUESTED

## Summary

A tarefa entrega o modelo de página de serviço (4 slugs pré-renderizados), a política de privacidade e a 404, com
`paramMap` no lugar do `snapshot` e um `404.html` gerado pelo `scripts/pos-build.mjs`. O código é limpo, os
comandos de validação passam e a 404 responde com status 404 no servidor local.

Três problemas pedem ajuste antes de aprovar:

1. A política afirma que no navegador ficam **só** o tema e a escolha de cookies. Isso deixa de ser verdade quando o
   GA4 da 9.0 entrar.
2. O requisito "todas as páginas com `SectionHeaderComponent` e `CardComponent`" não foi cumprido na política nem
   na 404, e o relatório não registra a decisão.
3. O teste do controlador na política não prova nada enquanto todos os dados estão `PENDENTE`.

Os três são correções pequenas.

## Evidências desta revisão (rodadas em `site/`)

| Comando | Resultado |
|---|---|
| `npx ng test --no-watch` | `Test Files 18 passed (18)`, `Tests 96 passed (96)` |
| `npm run format:check` | `All matched files use Prettier code style!`, exit 0 |
| `npx playwright test` (roda `npm run build` antes) | `92 passed (1.3m)` |
| `dist/td-site/browser/404.html` | `<meta name="robots" content="noindex">`, sem canonical, `ng-server-context="ssg"` |
| `grep -c "<h1"` nos 4 serviços, na política e no `404.html` | 1 em cada |

Console do Chrome, com o build servido por `scripts/servidor-local.mjs` na porta **4301**. A 4200 não foi tocada. O
servidor foi encerrado no fim.

| URL | Status | H1 | robots | canonical | Console |
|---|---|---|---|---|---|
| `/servicos/nao-existe` | 404 | Página não encontrada | noindex | nenhum | só `Failed to load resource ... 404` (o próprio documento) |
| `/pagina-que-nao-existe` | 404 | Página não encontrada | noindex | nenhum | idem |
| `/servicos/gestao-documental` | 200 | Gestão Documental | — | `/servicos/gestao-documental` | limpo |
| `/404` | **200** | Página não encontrada | noindex | nenhum | limpo |
| `/404.html` | 308 para `/404`, depois **200** | idem | noindex | nenhum | limpo |

**Hidratação.** Para saber se o DOM pré-renderizado foi reaproveitado, guardei a referência do `<h1>` no
`DOMContentLoaded` e a comparei depois do `networkidle`:

- `/servicos/nao-existe`: `same:false, connected:false`. O Angular **descartou** o DOM do `404.html` e renderizou de
  novo dentro de `app-servico-page`. Não houve erro no console.
- `/pagina-que-nao-existe`: `same:true`. A página foi hidratada.
- `/servicos/gestao-documental`: `same:true`. A página foi hidratada.

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| site/src/app/features/servico/servico.page.ts | ✅ | 0 |
| site/src/app/features/servico/servico.page.html | ⚠️ | 2 (minor) |
| site/src/app/features/servico/servico.page.scss | ✅ | 0 |
| site/src/app/features/servico/servico.page.spec.ts | ✅ | 0 |
| site/src/app/features/politica/politica.page.ts | ⚠️ | 1 (major) |
| site/src/app/features/politica/politica.page.html | ⚠️ | 1 major, 2 minor |
| site/src/app/features/politica/politica.page.spec.ts | ❌ | 1 major, 1 minor |
| site/src/app/features/nao-encontrada/nao-encontrada.page.ts | ⚠️ | 1 major (compartilhado), 2 minor |
| site/src/app/conteudo/servicos.ts | ✅ | 0 |
| site/src/app/conteudo/tipos.ts | ✅ | 0 |
| site/src/app/conteudo/empresa.ts | ✅ | 0 |
| site/src/app/app.routes.ts | ⚠️ | 1 (minor) |
| site/scripts/pos-build.mjs | ✅ | 0 |
| site/package.json | ✅ | 0 |
| site/playwright.config.ts | ✅ | 0 |
| site/vercel.json | ✅ | 0 (suposição registrada no relatório) |
| site/e2e/paginas.spec.ts | ⚠️ | 1 (minor) |
| tasks/prd-redesign-site/8_task_relatorio.md | ⚠️ | 2 omissões |

## Issues Found

### 🔴 Critical Issues

Nenhum problema crítico encontrado.

### 🟡 Major Issues

**M1. A política afirma algo que deixará de ser verdade com o GA4.** Arquivo: `politica.page.html:42-45`.

O texto diz: "No seu navegador ficam **só** a preferência de tema (claro ou escuro) e a sua escolha sobre os
cookies de métricas."

- **Hoje:** o código só grava `localStorage('td-theme')` (`core/theme.service.ts:35`, `index.html:13`). Ainda não
  existe aviso de cookies nem GA: a busca por `gtag|googletagmanager|cookieconsent` em `src/` não acha nada. Os
  parágrafos sobre GA (`:26-29`) e sobre a escolha de cookies descrevem a 9.0, não o site de agora.
- **Na 9.0:** a techspec (linhas 14 e 85-88) traz o vanilla-cookieconsent, que grava a escolha, e o `gtag.js` depois
  do aceite. O `gtag.js` grava os cookies `_ga` e `_ga_<id>`. Isso é o comportamento padrão do GA4 e falta conferir
  no build da 9.0. Com esses cookies, o "só" fica falso.

Correção: trocar o "só" por uma lista fiel. Por exemplo: "o tema; a escolha sobre métricas; e, se você aceitar, os
cookies do Google Analytics (`_ga`)". Registrar no relatório (ou na 9.0) que esse parágrafo e o de GA precisam ser
conferidos contra o código da 9.0.

**M2. O requisito de componentes não foi cumprido na política nem na 404.** Arquivos: `politica.page.html` (inteiro),
`nao-encontrada.page.ts:15-25`.

A `8_task.md` pede: "Todas as páginas com `SectionHeaderComponent` e `CardComponent`". A `ServicoPage` usa os dois
(`servico.page.html:8,13,14,24`). A `PoliticaPage` e a `NaoEncontradaPage` não usam nenhum: a busca por
`app-card|app-section-header|CardComponent|SectionHeader` nos dois diretórios não acha nada. O relatório não fala
disso.

Correção: usar os dois componentes, ou registrar a decisão no relatório com o motivo. Um motivo possível: texto
legal corrido não cabe em card.

**M3. O teste do controlador não prova nada enquanto os dados estão `PENDENTE`.** Arquivo:
`politica.page.spec.ts:22-28`.

Em `empresa.ts:18-24`, `razaoSocial`, `cnpj`, `email` e `prazoGuardaContatos` valem todos `'PENDENTE'`. Então cada
`expect(texto).toContain(EMPRESA.cnpj)` só procura a palavra "PENDENTE" em qualquer lugar do texto. Tirar
`{{ empresa.cnpj }}` do template (`politica.page.html:7`) não faz o teste falhar. O mesmo vale para
`toContain(EMPRESA.prazoGuardaContatos)` (`:44`).

Isso vai contra a regra de revert-check. O relatório também não lista esse caso.

Correção: conferir cada campo no lugar certo. Por exemplo:
`expect(texto).toMatch(new RegExp(\`CNPJ\\s+${EMPRESA.cnpj}\`))`. Outra opção é sobrescrever `EMPRESA` no teste com
valores distintos. Depois, fazer o revert-check de cada campo.

### 🟢 Minor Issues

**m1. `/servicos/nao-existe` não é hidratado: o DOM é descartado e renderizado de novo.** Arquivos: `pos-build.mjs`,
`servico.page.html:42-44`.

O `404.html` vem da rota `/404`, que coloca `NaoEncontradaPage` direto no outlet. No navegador, a rota
`servicos/:slug` cria `ServicoPage` e só depois `NaoEncontradaPage`. Na medição acima, o `<h1>` original saiu do
DOM (`connected:false`). Não há erro no console e o visual é igual. A afirmação do relatório ("não houve erro de
hidratação") está correta, mas não diz que, nessa URL, a página é renderizada de novo em vez de hidratada. Registrar
no relatório. Corrigir não é obrigatório.

**m2. `/404` e `/404.html` respondem 200.** Arquivos: `app.routes.ts:17-22` e o servidor local.

A página tem `noindex` (soft 404), então o impacto é baixo. Garantir que o sitemap da 10.0 não inclua `/404`.

**m3. O `og:url` do `404.html` estático aponta sempre para `/404`.** Arquivo: `nao-encontrada.page.ts:43`.

O `Router.url` no prerender vale `/404`. No navegador o valor é corrigido (medido:
`og:url=.../servicos/nao-existe`), mas o crawler que não roda JS lê `/404`. O impacto é baixo porque a página tem
`noindex`. Opção: não definir `og:url` quando `indexar === false`.

**m4. O WhatsApp da 404 usa a origem `'fab'`.** Arquivo: `nao-encontrada.page.ts:39`.

Na 9.0 a origem vira o parâmetro do evento (`shared/whatsapp.ts:4`). Com `'fab'`, o clique na 404 se mistura com o
botão fixo, e a própria 404 também mostra o botão fixo. Decidir uma origem própria (`'nao-encontrada'`) ou registrar
a escolha.

**m5. A frase sobre o assunto é ambígua.** Arquivo: `politica.page.html:12-13`.

O texto diz: "e, se quiser, empresa e telefone, além do assunto". Dá para ler que o assunto é opcional, mas ele é
obrigatório: `assunto: z.enum(ASSUNTOS)` em `api/_lib/contato.schema.ts:26`, sem `.optional()`. Sugestão: "nome,
e-mail, assunto e mensagem (obrigatórios) e, se quiser, empresa e telefone".

**m6. A política não diz que a Vercel recebe o IP.** Arquivo: `politica.page.html:24`.

A política explica o envio de IP só para o Google Fonts. A Vercel, como hospedagem, também recebe o IP e a
requisição de cada visita. Vale uma linha, para a revisão da TD avaliar. A função `api/contato.ts:37-45` não grava
dado pessoal no log, e isso foi conferido.

**m7. Textos novos ficaram fora da lista "a revisar pela TD".** Arquivos: `servico.page.html:13,24,33,36,38` e
`nao-encontrada.page.ts:17`.

Os títulos e botões "Na prática", "Do primeiro contato ao acompanhamento", "Quer isso na sua operação?", "Falar
sobre este serviço" e "Mandar mensagem", e a frase "O endereço pode ter mudado ou estar digitado errado.", são texto
novo. Não vêm do original e não estão no relatório. Nenhum inventa número, cliente ou prazo, mas precisam constar
na lista.

**m8. Nada garante que cada serviço tem uma dor.** Arquivo: `servico.page.html:6`.

Com `@if (p.dor; as dor)`, um serviço sem dor perde a seção "O problema" (RF7.2) sem nenhum aviso. Hoje os 4 têm
(`dores.ts:5-26`), mas nenhum teste confere isso. Sugestão: um teste unitário que percorre `SERVICOS` e exige uma
`DOR` para cada um, ou o E2E estático conferindo "O problema" nos 4 HTML.

**m9. O E2E não confere `noindex` no HTML estático da 404.** Arquivo: `paginas.spec.ts:67-76`.

O teste confere o status e o texto, mas não o `<meta name="robots" content="noindex">` no `404.html`. Eu conferi por
grep. Falta uma asserção, porque o unitário só cobre o DOM do navegador.

**m10. O `shell.spec` perdeu a cobertura do ramo "botão fixo visível sem cruzar texto".** Arquivo:
`e2e/shell.spec.ts:109-123`.

O relatório registra isso. Com conteúdo real, `/servicos/gestao-documental` passa a rolar, e só o ramo `toBeHidden`
roda. A política foi trocada para a página curta só no teste de "aparece ao chegar no fim" (`:177-184`), que não
confere sobreposição. Sugestão: ao rolar até o fim, medir a sobreposição na política.

## ✅ Positive Highlights

- **`paramMap`** (`servico.page.ts:37-53`): usa `takeUntilDestroyed()` no construtor e um `signal`, e o SEO é
  definido de forma síncrona, por isso o prerender sai certo. O teste `servico.page.spec.ts:51-61` falharia com
  `snapshot`, porque o componente é reaproveitado entre os slugs.
- **Slug inexistente:** a página reaproveita a `NaoEncontradaPage`, que define `noindex` e tira o canonical
  (`seo.service.ts:53-55`). O teste unitário cobre isso, e eu medi o mesmo comportamento no navegador.
- **`pos-build.mjs`:** falha com exit 1 e mensagem clara se `/404/index.html` não existir. O Playwright e o
  `vercel.json` usam o mesmo `npm run build`.
- **E2E estático** (`paginas.spec.ts:17-40`): lê o HTML sem JavaScript e exige H1, `<title>`, descrição e canonical
  únicos nos 4 serviços. A navegação até a política é testada por clique, no rodapé e no formulário.
- **Medidas:** 14 px, 44 px, rolagem lateral e axe a 320 e 390 px nos dois temas, para serviço, política e 404.
- **Fidelidade:** os itens e os títulos dos serviços vêm de `original/index.html:637-673`, e "O problema" usa as
  dores de `original/index.html:618-621` sem mudar o texto. O "como funciona" não traz número, cliente nem prazo, e
  está marcado `REVISAR COM A TD` (`servicos.ts:4-5`). Os dados `PENDENTE` continuam visíveis de propósito.
- **Política fiel ao código em:**
  - Resend, que entrega o e-mail (`api/_lib/enviar-contato.ts`);
  - Vercel, a hospedagem;
  - Google Fonts em toda visita (`src/index.html:29-33`);
  - simulador sem envio;
  - nenhum banco de dados;
  - log da função sem dado pessoal (`api/contato.ts:29`);
  - campos do formulário (`contato.schema.ts:16-27`).

  A política cobre os itens do RF8.1: dados, finalidade, destinatários (com o serviço de e-mail), guarda, exclusão e
  controlador.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ⚠️ standalone, OnPush, signals, `@if`/`@for`, `takeUntilDestroyed` corretos; a política e a 404 sem os componentes pedidos (M2) |
| TypeScript | ✅ nenhum `any`; `Pagina` tipada; `comoFunciona: readonly string[]` |
| Testing | ⚠️ unitários e E2E bons; teste do controlador vazio (M3); faltam checagem de dor por serviço e `noindex` estático |

## Recomendações

1. **M3:** reescrever o teste do controlador para não depender de `PENDENTE`, e fazer o revert-check de cada campo.
2. **M1:** corrigir o "só" em `politica.page.html:42-45` e criar uma pendência na 9.0 para conferir o texto de
   GA e de cookies contra o código real.
3. **M2:** aplicar `SectionHeaderComponent` e `CardComponent` na política e na 404, ou registrar a decisão no
   relatório.
4. **m5 e m6:** ajustar a frase do assunto e citar o IP recebido pela Vercel.
5. **m7:** completar a lista de textos a revisar pela TD no relatório.
6. **m1:** registrar no relatório que `/servicos/nao-existe` é renderizado de novo, e não hidratado.
7. **m2, m4, m8, m9 e m10:** tratar quando der. Levar m2 (sitemap sem `/404`) para a 10.0.

## Verdict

**CHANGES REQUESTED.** Não há problema crítico. A F7 está atendida (RF7.1-7.3, conferido no HTML estático) e a
RF8.1 também, em conteúdo. São três problemas major, todos pequenos:

- um texto da política que deixará de ser verdade com o GA4;
- um requisito de componente não cumprido nem registrado;
- um teste que não falha sem a mudança.

O relatório bate com o código no que afirma: 7 rotas no `dist/`, 96 e 92 testes, `404.html` com 404 no servidor
local e `vercel.json` com a pendência declarada. Ficaram de fora M2, M3, m1 e m7.

Os revert-checks do relatório não foram refeitos nesta revisão. Só o de M3 foi analisado, lendo o código.

Próximo passo: corrigir M1-M3, rodar de novo `npx ng test --no-watch` e `npx playwright test`, e pedir nova revisão.
