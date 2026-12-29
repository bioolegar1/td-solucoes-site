# Review: Task 3.0 - Shell, conteúdo tipado, SEO base e rotas com prerender

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 3_task.md
**Task Type**: Frontend
**Status**: APPROVED WITH OBSERVATIONS

## Summary

A moldura está completa e bate com a tarefa e com a techspec: conteúdo tipado, `whatsappUrl` pura, cabeçalho com a
marca em texto, rodapé com os dados (`PENDENTE` de propósito), um único botão fixo, `SeoService` e rotas com prerender
dos 4 slugs. Rodei tudo de novo nesta revisão e passou. O HTML estático de cada página tem título, descrição, Open Graph,
canonical e o `href` completo do WhatsApp.

Há um problema maior. O E2E diz que prova "marca visível a 390/320 px", mas passa com o nome da marca escondido. Fiz a
sondagem abaixo. Hoje só os prints provam RF2.6 no celular. O resto são observações menores.

## Evidência coletada nesta revisão

| Comando (em `site/`) | Resultado |
|---|---|
| `npx ng test --no-watch` | `Test Files 9 passed (9)`, `Tests 32 passed (32)`, exit 0 |
| `npx ng build` | `Prerendered 6 static routes.`, exit 0 |
| `npm run format:check` | `All matched files use Prettier code style!`, exit 0 |
| `npx playwright test` (cópia da config na porta 4310, ver nota) | `26 passed (9.0s)`, exit 0 |

Nota: a 4300 tinha conexões em `TIME_WAIT` e nenhum listener. Mesmo assim usei uma cópia temporária da config na porta
4310, para não colidir com outra execução. A cópia já foi apagada.

**HTML estático (`dist/td-site/browser/`)**, extraído com `grep`:

| Página | `<title>` | canonical / `og:url` | WhatsApp no HTML |
|---|---|---|---|
| `index.html` | `TD Soluções Logísticas \| Gestão logística e operacional para transportadoras e frotas` | `https://tdsolucoeslogisticas.com.br/` | 2× `https://wa.me/5567992039037?text=Ol%C3%A1!...agendar%20uma%20conversa.` |
| `servicos/gestao-logistica-operacional/` | `Gestão logística e operacional \| TD Soluções Logísticas` | `.../servicos/gestao-logistica-operacional` | 2× |
| `servicos/gestao-administrativa-financeira/` | `Gestão administrativa e financeira \| TD Soluções Logísticas` | `.../servicos/gestao-administrativa-financeira` | 2× |
| `servicos/gestao-documental/` | `Gestão documental: CT-e, MDF-e e agregados \| TD Soluções Logísticas` | `.../servicos/gestao-documental` | 2× |
| `servicos/treinamentos-capacitacao/` | `Treinamentos e capacitação para transportadoras \| TD Soluções Logísticas` | `.../servicos/treinamentos-capacitacao` | 2× |
| `politica-de-privacidade/` | `Política de privacidade \| TD Soluções Logísticas` | `.../politica-de-privacidade` | 2× |

Toda página também tem estas tags:

- `description` e `og:description` iguais e próprias da página;
- `og:title` igual ao `<title>`;
- `og:type`, `og:site_name`, `og:locale=pt_BR`;
- `og:image=https://tdsolucoeslogisticas.com.br/img/og-image.jpg`;
- `twitter:card=summary_large_image`.

`index.csr.html` só tem `<title>TD Soluções Logísticas</title>`. É esperado, porque a 404 fica para a 8.0.

**Textos x `original/index.html`:**

- Os 4 títulos e os 13 itens de `servicos.ts:8-56` batem letra a letra com `original/index.html:639-671`.
- Slogan: `empresa.ts:10` = `:900`. Número: `empresa.ts:16` = `:935` (`_p=['55','67','99203','9037']`).
- Mensagem padrão: `whatsapp.ts:9-10` = `:937`.
- Logo: `logo.component.ts:11-59` = `:514-520`.
- Ícone do botão: vem de `:907`. Não conferi o path letra a letra.
- Nenhum número, cliente ou prazo inventado. `clientes.ts` e `depoimentos.ts` estão vazios. Os cinco campos da TD estão
  `PENDENTE`.

**Imagens:** os 9 arquivos de `site/public/img/` têm `sha256sum` igual ao arquivo de mesmo nome em `original/`.

**Sondagens no navegador** (spec temporária, já apagada, contra o build servido na 4310):

1. **Marca no celular.** A 320 px, injetei `.marca__nome{display:none!important}` e rodei as asserções de
   `shell.spec.ts:88-89`. Elas **passaram**.
2. **Medida "não cobre texto".** A 390 px, injetei um `<p>` com texto embaixo do botão. A medida de
   `shell.spec.ts:44-74` achou **2** retângulos cruzando. A medida funciona.
3. **Tamanhos a 320 px:** marca 191×44, botão de tema 44×44, botão fixo 56×56. Os links do rodapé têm 44 px de altura.
4. **Nomes acessíveis** (`ariaSnapshot`):
   - `link "TD Soluções Logísticas"`: o texto do SVG fica de fora por causa do `aria-hidden`.
   - `button "Tema escuro"`, `link "Falar no WhatsApp"`, `link "(67) 99203-9037"`, `link "Política de privacidade"`.
   - A 1440 px: `navigation "Seções da página inicial"` com Solução, Serviços e Simulador.
5. **Foco por teclado a 320 px.** A ordem é marca, tema, WhatsApp do rodapé, política e botão fixo. Todos ficam com
   `outline: 3px solid` (`_base.scss:43`).
6. **Âncoras:** `document.getElementById` de `solucao`, `servicos` e `simulador` dá `false`. Os links do cabeçalho
   ainda não levam a nada. Ver o item menor 1.

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| `site/src/app/conteudo/tipos.ts` | ✅ | 0 |
| `site/src/app/conteudo/empresa.ts` | ⚠️ | 1 |
| `site/src/app/conteudo/servicos.ts` / `servicos.spec.ts` | ⚠️ | 1 |
| `site/src/app/conteudo/clientes.ts` / `depoimentos.ts` | ✅ | 0 |
| `site/src/app/shared/whatsapp.ts` / `whatsapp.spec.ts` | ⚠️ | 1 |
| `site/src/app/shared/logo.component.ts` | ✅ | 0 |
| `site/src/app/core/seo.service.ts` / `seo.service.spec.ts` | ⚠️ | 2 |
| `site/src/app/layout/site-header/*` | ⚠️ | 1 |
| `site/src/app/layout/site-footer/*` | ⚠️ | 1 |
| `site/src/app/layout/whatsapp-fab/whatsapp-fab.component.ts` | ⚠️ | 1 |
| `site/src/app/features/home/home.page.ts` | ✅ | 0 |
| `site/src/app/features/servico/servico.page.ts` | ⚠️ | 1 |
| `site/src/app/features/politica/politica.page.ts` | ✅ | 0 |
| `site/src/app/features/nao-encontrada/nao-encontrada.page.ts` | ✅ | 0 |
| `site/src/app/app.routes.ts` / `app.routes.server.ts` / `app.config.ts` | ✅ | 0 |
| `site/src/app/app.html` / `app.scss` / `app.ts` / `app.spec.ts` | ✅ | 0 |
| `site/public/img/*` (9 arquivos) | ✅ | 0 |
| `site/e2e/shell.spec.ts` | ❌ | 2 |

## Issues Found

### 🔴 Critical Issues

Nenhum problema crítico encontrado.

### 🟡 Major Issues

1. **O E2E de "marca visível no celular" não prova RF2.6** (`site/e2e/shell.spec.ts:88-89`).
   - `toContainText` lê `textContent`, que existe mesmo com o elemento escondido.
   - `toBeVisible` em `a.marca` passa porque o logo continua visível.
   - Na sondagem 1, com `.marca__nome` em `display:none`, as duas asserções passaram.
   - O teste de unidade (`site-header.component.spec.ts:20-22`) também não mede visibilidade, porque jsdom não aplica CSS.
   - Hoje só os prints de `evidencias/3/` mostram o nome a 320/390 px.
   - O relatório não tem revert-check deste ponto no E2E. O revert do `&ngsp;` vale só para o teste de unidade.

   Correção sugerida:

   ```ts
   const nome = page.locator('app-site-header .marca__nome');
   await expect(nome).toBeVisible();
   await expect(nome).toHaveText(/TD Soluções\s+Logísticas/, { useInnerText: true });
   ```

   Depois, faça o revert-check com `.marca__nome { display: none }` abaixo de 768 px. O teste precisa falhar.

### 🟢 Minor Issues

1. **Âncoras do cabeçalho diferentes das do site antigo** (`site-header.component.ts:20-24`).
   - O cabeçalho aponta para `/#solucao`, `/#servicos` e `/#simulador`.
   - O original usa `#desafio`, `#solucoes`, `#simulador`, `#valor`, `#equipe` e `#contato` (`original/index.html:524-529`).
   - O PRD (`prd.md:155`) diz que "as âncoras da página inicial continuam funcionando". Um link antigo para `/#solucoes`
     quebraria.
   - Na 4.0, use os ids do original (ao menos `solucoes`) ou registre a troca como decisão.
   - Hoje os três links não levam a nada (sondagem 6). Isso é esperado até a 4.0.
2. **Revert-check da medida "não cobre texto" não está no relatório** (`3_task_relatorio.md`, linha "E2E botão sem cobrir
   texto").
   - O revert do relatório trocou o botão por um de 48 px. Isso só derruba as asserções de tamanho
     (`shell.spec.ts:93-94`), e não a de cruzamento (`:97-104`).
   - A sondagem 2 desta revisão mostrou que a medida detecta texto embaixo do botão (2 cruzamentos).
   - Registre esse revert no relatório: posicionar texto sob o botão faz o teste falhar.
3. **A medida da primeira tela vale para as páginas provisórias.**
   - Hoje a primeira tela é só o H1 e o rodapé (print `inicio-light-320.png`).
   - Rode `shell.spec.ts:76-113` de novo na 4.0 (topo) e na 8.0 (corpo do serviço). Ele precisa continuar no pipeline.
4. **Componente reaproveitado entre serviços** (`servico.page.ts:13-14`, `:16-27`).
   - O slug vem de `snapshot`, e o SEO é definido no construtor.
   - A estratégia padrão de reuso do Router mantém a mesma instância ao ir de `/servicos/a` para `/servicos/b`. O H1 e o
     SEO ficariam os da página anterior.
   - Hoje não há link entre serviços, então não acontece. É um risco para a 8.0.
   - Correção: ler `paramMap` como signal (`toSignal`) ou usar `withComponentInputBinding()` com `input()`. Defina o SEO
     num `effect` ou ao mudar o parâmetro.
   - Isto é uma suposição sobre a 8.0. Não reproduzi.
5. **Canonical junto com `noindex`** (`seo.service.ts:44-47`).
   - O canonical é sempre gravado, inclusive na 404 e no slug desconhecido.
   - Página `noindex` com canonical para si mesma manda dois sinais. Considere remover o canonical quando
     `indexar === false`.
6. **Open Graph mais pobre que o original** (`seo.service.ts:35-42`).
   - O original tem `og:image:width`, `og:image:height` e `og:image:alt` (`original/index.html:20-22`), além de
     `twitter:title`, `twitter:description` e `twitter:image` (`:25-26`).
   - O `SeoService` não grava nenhuma dessas tags. Vale acrescentar `og:image:width=1200`, `og:image:height=630` e
     `og:image:alt`.
7. **Citação de linha imprecisa** (`empresa.ts:11-13`).
   - O comentário cita `original/index.html:9`, mas a linha 9 termina com "Agende uma conversa.".
   - O texto usado é igual ao de `:18` (`og:description`). Corrija a citação para `:18`.
8. **Mensagem por serviço não vem do original** (`whatsapp.ts:25`).
   - A mensagem "gostaria de falar sobre ${titulo}." é decisão desta tarefa, registrada no relatório.
   - Ao contrário das descrições de SEO (`servicos.ts:4`), não está marcada `REVISAR COM A TD`. Marque no código.
9. **`servicos.spec.ts` confere só um item do original** (`servicos.spec.ts:20-23`).
   - O teste confere a contagem `[4, 2, 3, 4]` e um único item. Um item alterado passaria.
   - Conferi os 13 itens à mão nesta revisão.
   - Sugestão: um teste com a lista completa dos títulos e itens copiados de `original/index.html:639-671`.
10. **O botão fixo abre nova aba sem avisar** (`whatsapp-fab.component.ts:12`; também `site-footer.component.html:37`).
    - Com `target="_blank"`, o nome acessível "Falar no WhatsApp" não avisa da nova aba.
    - Sugestão: `aria-label="Falar no WhatsApp (abre em nova aba)"`. O E2E usa esse nome
      (`shell.spec.ts:19,91,123`) e teria de ser atualizado.
11. **WhatsApp do rodapé desalinhado** (`site-footer.component.scss:40-46`).
    - No print `servico-dark-1440.png`, o número fica uns 10 px abaixo dos outros valores da linha.
    - O motivo é o `inline-flex` com `min-height: 44px` dentro do `<dd>`. É só estético, e o alvo de 44 px deve ficar.
12. **Sem link "pular para o conteúdo"** (`app.html:1-2`).
    - No desktop há 5 paradas de tabulação antes do `<main>`. Não é exigido na 3.0, mas o PRD pede teclado completo e
      WCAG 2.2 AA (`prd.md:161`).
    - Considere o link na 4.0, quando o cabeçalho ganhar peso.

## ✅ Positive Highlights

- O `href` do WhatsApp sai pronto no HTML pré-renderizado, por uma função pura (`whatsapp.ts:16-18`). O site antigo
  montava o link por script (`original/index.html:934-940`) e deixava `href="#"` sem JS.
- `autorizado: true` como tipo literal (`tipos.ts:15-27`): o compilador impede cliente ou depoimento sem autorização.
- A reserva do botão é um token (`_tokens.scss:37`), que soma o botão, as margens e `safe-area-inset-bottom`, e o rodapé
  a usa (`site-footer.component.scss:13`). Medida E2E no fim da página em `shell.spec.ts:115-127`.
- A medida "não cobre texto" usa `Range.getClientRects` por linha. Assim, uma caixa larga sem letra embaixo do botão não
  dá falso positivo. O relatório explica o ajuste.
- O cabeçalho rola com a página no celular e só fica `sticky` a partir de 768 px (`site-header.component.scss:69-74`).
  Resolve o cabeçalho fixo de 70 px do original.
- Marca com nome acessível certo: o logo tem `aria-hidden`, e o `&ngsp;` evita "SoluçõesLogísticas" colado.
- O `SeoService` mantém um só canonical e uma só descrição ao trocar de rota (spec `:54-64`). O `noindex` liga e desliga.
- Cada componente é standalone, usa `OnPush` e `inject()`. Não há `any`.
- O relatório tem revert-checks reais e registra os que foram refeitos por falha de método.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ✅ |
| TypeScript | ✅ |
| Testing | ⚠️ (E2E da marca não prova visibilidade) |

## Recommendations

1. **(Maior)** Trocar as asserções de `shell.spec.ts:88-89` por `toBeVisible()` em `.marca__nome` e fazer o revert-check
   com o nome escondido no celular.
2. Registrar no relatório o revert-check da medida de cruzamento (texto sob o botão).
3. Antes da 4.0, alinhar os ids das seções com os do original (`#solucoes` etc.) ou registrar a troca como decisão.
4. Antes da 8.0, tornar a `ServicoPage` reativa ao `slug`.
5. Itens menores de SEO: tags `og:image:*` e o canonical na página com `noindex`.
6. Marcar `REVISAR COM A TD` na mensagem por serviço e corrigir a citação de `empresa.ts:11`.

## Verdict

**APPROVED WITH OBSERVATIONS.** Não há problema crítico. Os critérios de sucesso da tarefa foram conferidos de novo
nesta revisão:

- 6 páginas no build, cada uma com `<title>` e canonical próprios;
- `href` `https://wa.me/5567992039037` no HTML estático de `/` e das páginas de serviço;
- botão fixo de 56 px que não cruza texto a 390 e 320 px;
- sem rolagem lateral;
- 26/26 E2E, 32/32 testes de unidade e Prettier ok.

O único problema maior é de prova. O nome da marca aparece no celular (prints e `ariaSnapshot`), mas o E2E que diz
provar isso passa sem ele. Corrija o item 1 antes de fechar a tarefa, ou logo no início da 4.0.
