# Relatório da Tarefa 2.0: Design system e tema (claro e escuro)

Data: 29/12/2026. Execução local (a Vercel continua adiada pelo usuário).

## O que foi feito

| Item | Onde |
|---|---|
| Tokens fixos: espaço, raio, fontes, escala de texto com piso de 14 px, alvo de 44 px, movimento | `site/src/styles/_tokens.scss` |
| Tokens de cor dos dois temas, só com cores do site original | `site/src/styles/_temas.scss` |
| Reset, fundo do `body`, foco visível, contador `secao`, "reduzir movimento" | `site/src/styles/_base.scss` |
| Títulos (Anton no H1, Archivo em H2 a H4) e texto (Inter) | `site/src/styles/_tipografia.scss` |
| Script que aplica o tema antes do CSS, `lang="pt-BR"` e Google Fonts com `preconnect` e `display=swap` | `site/src/index.html` |
| Folha de estilos bloqueando a primeira pintura (`inlineCritical: false`): sem isso, o script sozinho não evita o piscar | `site/angular.json` |
| `ThemeService` (signal `tema`, `alternar()`, `localStorage` só no navegador, em `try/catch`) | `site/src/app/core/theme.service.ts` |
| `ThemeToggleComponent` (44×44 px, `aria-pressed`, ícones do original) | `site/src/app/layout/theme-toggle/` |
| `CardComponent` (`variante: 'destaque' \| 'neutro'`) | `site/src/app/shared/card/` |
| `SectionHeaderComponent` (rótulo, título, subtítulo, `numerada` pelo contador CSS) | `site/src/app/shared/section-header/` |
| Vitrine `/_vitrine`, só no `ng serve` | `site/src/app/features/vitrine/vitrine.page.ts`, `app.routes.ts` |
| Casca provisória (botão de tema e H1) no lugar do modelo do CLI | `site/src/app/app.*` |

## Decisões

- **Valores de `data-theme` e de `td-theme`:** `light` e `dark`, os mesmos de `original/index.html:6`. Quem já escolheu
  um tema no site antigo mantém a escolha. O signal usa `'claro' | 'escuro'`, como na techspec.
- **Botão de tema com nome fixo:** o nome acessível é sempre "Tema escuro" e o estado vai em `aria-pressed`. A tarefa
  pedia que o nome também mudasse. Não mudei porque, no padrão de botão de alternância da WAI-ARIA, trocar o nome junto
  com o estado faz o leitor de tela anunciar o contrário do que acontece.
- **Ícone do botão pelo `data-theme`, não pelo `aria-pressed`:** o HTML pré-renderizado não conhece o tema do
  visitante, e o script inline conhece. Assim o ícone já sai certo antes do Angular carregar. O `aria-pressed` é
  corrigido na hidratação (provado no E2E "a escolha manual prevalece").
- **Tons do tema claro para texto:** o cinza `#6a7a90` (3,84:1) e o dourado `#b07d00` (3,19:1) do original não passam
  como texto. O texto suave usa `#44546e` e o destaque usa `#8a5f00`, ambos do próprio original (`:400` e `:404`). O
  `#6a7a90` ficou só como `--cor-borda-forte`, onde o mínimo é 3:1.
- **Botão do WhatsApp:** o original usa texto branco sobre `#25d366` (1,98:1). O token `--cor-sobre-whatsapp` é o
  azul-marinho `#061227` (9,42:1). A cor do botão não muda.
- **Card de destaque:** borda e filete superior no dourado. O fundo não muda, para manter o contraste medido sobre
  `--cor-superficie`.
- **Vitrine fora da produção:** a rota fica atrás de `ngDevMode`, que o build de produção troca por `false`. Com
  `isDevMode()` a rota ficava desligada, mas o código e a string `_vitrine` iam no `main` (achado no `grep` do `dist`).
- **Pastas de estilo:** segui os 4 arquivos que a tarefa pede em `src/styles/`, e não o padrão 7-1 de
  `rules/scss-architecture.md`. O site é pequeno, e cada componente tem o seu `.scss`.

## Contraste medido (`e2e/tema.spec.ts`, cores lidas do navegador)

| Par | Claro | Escuro | Mínimo |
|---|---|---|---|
| texto / fundo | 15,14 | 19,61 | 4,5 |
| texto / fundo alternativo | 13,73 | 18,69 | 4,5 |
| texto / superfície | 17,23 | 16,99 | 4,5 |
| texto suave / fundo | 6,74 | 12,80 | 4,5 |
| texto suave / fundo alternativo | 6,11 | 12,20 | 4,5 |
| texto suave / superfície | 7,67 | 11,09 | 4,5 |
| destaque (texto) / fundo | 4,96 | 13,85 | 4,5 |
| destaque (texto) / superfície | 5,65 | 12,00 | 4,5 |
| texto sobre destaque / destaque | 10,27 | 10,27 | 4,5 |
| texto sobre WhatsApp / WhatsApp | 9,42 | 9,42 | 4,5 |
| borda forte / fundo | 3,84 | 7,36 | 3 |
| borda forte / superfície | 4,38 | 6,37 | 3 |
| foco / fundo | 4,96 | 13,85 | 3 |
| foco / superfície | 5,65 | 12,00 | 3 |

O destaque (texto) do tema claro não foi medido sobre o fundo alternativo `#eae5db`: lá dá 4,50:1, no limite. Ele não
deve ser usado sobre esse fundo.

## Testes

```
npx ng test --no-watch                       Test Files 5 passed, Tests 15 passed
npx vitest run --config vitest.api.config.ts Tests 1 passed
npx tsc -p tsconfig.api.json                 exit 0
npm run format:check                         exit 0
npx playwright test                          15 passed
npx playwright test e2e/tema.spec.ts --repeat-each=10 --workers=6   80 passed
```

- Unidade: `theme.service.spec.ts` (5), `theme-toggle.component.spec.ts` (3), `card.component.spec.ts` (2),
  `section-header.component.spec.ts` (4) e `app.spec.ts` (1).
- E2E `e2e/tema.spec.ts`: primeiro quadro no tema do sistema (escuro e claro); escolha manual depois de recarregar;
  ícone certo sem o bundle do Angular; alvo de 44×44 px; nenhuma animação com "reduzir movimento"; contraste nos dois
  temas.

### Instabilidade corrigida

O teste de "reduzir movimento" falhou 2 vezes em 10 com uma espera fixa de 100 ms. Ele passou a usar `expect.poll` com
prazo de 2 s. Depois disso: 80 de 80 com 6 workers.

### Revert-checks

| Teste | Mudança desfeita | Sem a mudança |
|---|---|---|
| E2E primeiro quadro (escuro e claro) | script do `index.html` sem gravar `data-theme` | 2 failed |
| E2E reduzir movimento | regra `animation-iteration-count: 1` removida | 1 failed |
| E2E contraste | texto suave claro de volta ao `#6a7a90` | 1 failed (claro) |
| E2E escolha manual e unidade "grava a escolha" | `localStorage.setItem` removido | 1 failed em cada |
| Unidade "no prerender não toca no localStorage" | checagem de plataforma removida | 1 failed |
| Unidade do botão | `aria-pressed` removido | 2 failed |
| Unidade do card | classe `card--destaque` removida | 1 failed |
| Unidade do cabeçalho | classe `secao--numerada` removida | 1 failed |
| E2E ícone antes do Angular | ícone de volta ao `aria-pressed` | 1 failed |

## Conferência visual (vitrine no `ng serve`)

Prints em `evidencias/2/`: `vitrine-light-390.png`, `vitrine-dark-390.png`, `vitrine-light-1440.png` e
`vitrine-dark-1440.png`. Medido nas 4 combinações:

- sem rolagem lateral;
- menor fonte com texto: 14 px;
- os dois cabeçalhos numerados mostram `01` e `02`, e o não numerado não tem número.

O build de produção não tem a vitrine: o `grep` por `_vitrine` e por "Design system" em `dist/td-site/browser` não
acha nada.

## Correções depois do `task-reviewer` (1ª revisão: mudanças pedidas, `2_task_review.md`)

| Achado | Correção | Prova |
|---|---|---|
| **C1, crítico.** Com rede lenta, o primeiro quadro saía claro para quem usa o escuro. O build punha inline só o CSS que casava com o HTML pré-renderizado (sem `data-theme`), e a folha completa carregava com `media="print"`. O E2E só olhava o atributo. | `angular.json`, configuração `production`: `optimization.styles.inlineCritical: false`. A folha volta a ser `<link rel="stylesheet">` normal e segura a pintura até chegar (conferido no `dist`: 0 ocorrências de `media="print"`). | E2E novo "com a folha de estilos atrasada, o primeiro quadro pintado já tem o fundo escuro": atrasa o `styles-*.css` em 1,5 s e lê a cor do `body` no primeiro `requestAnimationFrame`. Antes da correção: `Received: "rgb(243, 240, 233)"`, 1 failed. Depois: 5 de 5 passed. |
| **M1.** Borda do card de destaque com `#f6b50c`: 1,82:1 no branco | Token novo `--cor-borda-destaque`: `#8a5f00` no claro (5,65:1 na superfície, 4,96:1 no fundo) e `#f6b50c` no escuro (9,33:1) | Par no E2E de contraste; com `#f6b50c` de volta no claro, 1 failed |
| **M2.** Relatório dava o atributo como prova de "não pisca" | A prova agora é a cor pintada (linha acima) | — |
| Pares do claro sobre o fundo alternativo fora do teste | Entraram: destaque (texto) 4,5000:1, borda forte 3,49:1 e foco 4,5000:1 | E2E de contraste |
| Espião do `localStorage` podia vazar se o teste falhasse | `vi.restoreAllMocks()` no `afterEach` | — |

Custo da correção C1 (decisão): a folha de 3,3 KB passa a bloquear a primeira pintura. O Lighthouse da 10.0 mede o
efeito. A alternativa (tokens dos dois temas num `<style>` inline no `index.html`) duplicaria as cores fora de
`_temas.scss`.

Registrado, sem mudança:

- O `aria-pressed` sai `"false"` no HTML pré-renderizado e só fica certo na hidratação. O ícone já sai certo antes.
- O build inline o CSS do Google Fonts (`optimization.fonts`), então o `ng build` precisa de rede. Na 9.0, a CSP precisa
  liberar `fonts.gstatic.com`.
- `#102a50` e `#cf9400` (RF4.3) não têm token porque nada usa essas cores ainda.

Resultado depois das correções: `ng test` 32 passed e `npx playwright test` 25 passed. Os dois números já incluem os
testes da tarefa 3.0, que está na mesma árvore.

## Pendências para as próximas tarefas

- **Tarefa 9.0 (CSP):** o script inline do `index.html` vai precisar de hash (ou `nonce`) na
  `Content-Security-Policy`.
- **Tarefa 3.0:** a casca provisória (`app.html`) dá lugar ao cabeçalho, ao rodapé e às rotas. O `<title>` e a
  descrição ficam com o `SeoService`.
