# Review: Task 5.0 - Simulador com teste de caracterização

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 5_task.md
**Task Type**: Frontend
**Status**: APPROVED WITH OBSERVATIONS

## Summary

O simulador foi portado sem mudar a conta. `calcularSimulacao` é uma função pura com a tabela `cfg`, o `bump`, a faixa,
as horas e os erros de `original/index.html:999-1019`. A mensagem do WhatsApp é a de `:1020-1025`. O estado fica em
`signal` e os resultados em `computed()`. O HTML pré-renderizado já sai com "R$ 4.097 – R$ 7.416" (RF6.3).

Conferi a conta de forma independente. Não usei a cópia do executor: extraí o bloco do simulador direto de
`original/index.html` e rodei com um DOM falso. Comparei o texto exibido e a mensagem com a função nova em 438
combinações. Deu **0 diferenças**.

Não há achado crítico nem maior. Os achados menores são de documentação (o relatório cita uma saída que o script não
gera), da cobertura do teste de extremos e de detalhes de acessibilidade.

## Evidência própria (em `site/`, em sequência, sem suítes em paralelo)

```
npx ng test --no-watch    Test Files 14 passed (14) · Tests 54 passed (54)
npx ng build              Prerendered 6 static routes. Application bundle generation complete.
npm run format:check      All matched files use Prettier code style!   (exit 0)
npx playwright test       58 passed (14.3s)
```

### Caracterização independente

Script meu, fora do projeto. Ele recorta de `original/index.html` o trecho entre `// ===== SIMULADOR =====` e
`</script>` e roda esse trecho com `new Function` e um `document` falso. Depois compara, campo a campo, com
`calcularSimulacao`, `brl` e `mensagemWhatsapp`, importados de uma cópia de `simulacao.ts`. Os campos comparados são
`r-eco`, `r-eco-ano`, `r-horas`, `r-erros`, `g-now-p`, `g-td-p` e o texto do `href`. A grade cruza frota {1, 12, 60,
120}, viagens {10, 180, 1.500, 3.000}, custo {5.000, 80.000, 600.000}, horas {2, 15, 80} e as 3 organizações, mais os 6
casos do spec:

```
casos 438 diferencas 0
padrao original: {"eco":"R$ 4.097 – R$ 7.416","ano":"≈ R$ 49.166 – R$ 88.992 por ano","horas":"29h","erros":"até 35%","now":"55%","td":"94%", "msg": "...economia de R$ 4.097 a R$ 7.416 por mês..."}
1200 viagens: R$ 4.342 – R$ 7.960
```

Os valores de `simulacao.spec.ts:16-21`, `:39-42` e `:55-57` batem com a saída de `evidencias/5/caracterizacao.mjs`, que
também rodei.

### HTML pré-renderizado (`dist/td-site/browser/index.html`)

```
simulador__economia"> R$ 4.097 – R$ 7.416 <
simulador__anual"> ≈ R$ 49.166 – R$ 88.992 por ano <
simulador__horas">29h<
<input ... type="range" class="campo__faixa" id="sim-custo" min="5000" max="600000" step="5000" value="80000" aria-valuetext="R$ 80.000" ...>
<button ... type="button" aria-pressed="true" ...>   (Média; Baixa e Boa com "false")
<label ... class="campo__rotulo" for="sim-frota">
```

### Medidas no navegador

Usei um script Playwright meu (Chrome), com o build servido na porta 4311. O servidor foi parado no fim.

| Medida | Resultado |
|---|---|
| Página inteira a 390×844 (`home.spec.ts`, os dois temas) | `{"conteudo":4154,"pagina":4844}`: bate com o relatório (meta O1: 5.908) |
| Botão do WhatsApp a 320 px | altura 60,4 px, `line-height` 18,2 px, **2 linhas** |
| Alvos do simulador a 320 px | 4 faixas com 44 px, 3 botões com 44 px, link com 60 px |
| `scrollWidth` a 320 px | 320 (sem rolagem lateral) |
| Teclado na faixa de custo | End: 600000 / "R$ 600.000"; Home: 5000 / "R$ 5.000"; PageUp: 65000; ArrowLeft: 60000. O resultado muda junto |
| Foco visível na faixa | `outline: solid 3px` |

**Revert-checks reproduzidos sem alterar código.** Injetei CSS na página com `addStyleTag`:

- `letter-spacing: .4em` no botão: o mesmo cálculo de `e2e/simulador.spec.ts:71-76` dá **3 linhas**, e o teste falharia;
- `.campo__faixa { height: auto }`: as faixas caem para **16 px**, e o teste de `:81-91` falharia.

Os outros revert-checks do relatório não foram reproduzidos, porque a revisão não altera código. A lógica de cada teste
é coerente com a falha relatada.

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| site/src/app/features/home/simulador/simulacao.ts | ✅ | 0 |
| site/src/app/features/home/simulador/simulacao.spec.ts | ⚠️ | 2 (m2, m3) |
| site/src/app/features/home/simulador/simulador.component.ts | ✅ | 0 |
| site/src/app/features/home/simulador/simulador.component.html | ⚠️ | 2 (m4, m5) |
| site/src/app/features/home/simulador/simulador.component.scss | ✅ | 0 |
| site/src/app/features/home/simulador/simulador.component.spec.ts | ✅ | 0 |
| site/src/app/features/home/home.page.ts | ✅ | 0 |
| site/src/styles/_botoes.scss | ⚠️ | 1 (m6) |
| site/src/styles.scss | ✅ | 0 |
| site/src/app/features/home/hero/hero.component.scss | ✅ | 0 |
| site/e2e/simulador.spec.ts | ⚠️ | 1 (m7) |
| site/e2e/home.spec.ts | ✅ | 0 |
| tasks/prd-redesign-site/5_task_relatorio.md | ⚠️ | 2 (m1, m8) |
| tasks/prd-redesign-site/evidencias/5/caracterizacao.mjs | ⚠️ | 1 (m1) |

## Issues Found

### 🔴 Critical Issues

Nenhum problema crítico.

### 🟡 Major Issues

Nenhum problema maior.

### 🟢 Minor Issues

**m1. O relatório mostra uma "saída" que o script não gera.**
- Onde: `5_task_relatorio.md:24-35` e `evidencias/5/caracterizacao.mjs:13`.
- O relatório diz "`evidencias/5/caracterizacao.mjs`, saída abaixo". A linha `:34`
  (`[12,1200,80000,15,"media"] "R$ 4.342 – R$ 7.960"`) não sai do script, porque o array `casos` não tem esse caso. O
  formato também é outro: o script imprime JSON, e o relatório mostra uma tabela.
- Em `:31` o relatório arredonda `ecoMax` para 5016, mas o script imprime `5015.999999999999`.
- O valor está certo (minha execução dá "R$ 4.342 – R$ 7.960"), mas a evidência não é a saída literal.
- Correção: acrescentar o caso de 1.200 viagens e a mensagem ao script, e colar a saída bruta. Outra saída é salvar a
  saída em `evidencias/5/caracterizacao.txt`.

**m2. O teste de extremos não move cada controle sozinho.**
- Onde: `simulacao.spec.ts:37-52`.
- A task pede "mínimos e máximos dos 5 controles". Os 4 casos põem todos no mínimo ou todos no máximo. Um erro que só
  aparece com um controle no extremo e os outros no padrão (por exemplo, trocar `Math.min(e.frota, 120)` por
  `Math.min(e.viagens, 120)` no `hcut`) passaria se as duas combinações coincidissem.
- Minha grade de 438 casos mostra que hoje a conta está certa. Isso não substitui um teste que fica no repositório.
- Correção: um `it.each` com cada controle no mínimo e no máximo e os outros no padrão, com valores gerados pela cópia
  do original.

**m3. O comentário aponta para o lugar errado.**
- Onde: `simulacao.spec.ts:3-4`.
- O comentário diz "script no relatório da tarefa 5.0", mas o script está em `evidencias/5/caracterizacao.mjs`.
- Correção: apontar o caminho.

**m4. A região `aria-live` fala a cada passo da faixa.**
- Onde: `simulador.component.html:55`.
- Com `aria-live="polite"`, cada ArrowRight ou cada passo do arraste anuncia a economia. O `aria-valuetext` também é
  anunciado, então o leitor fala duas vezes por passo. Isso é aceitável (a decisão está no relatório), mas pode ficar
  verboso com PageUp e PageDown.
- Correção opcional: `aria-atomic="true"` na região e um atraso curto (debounce) no texto anunciado. Outra saída é
  conferir com NVDA ou VoiceOver, se o usuário quiser.

**m5. Os rótulos do nível de organização mudaram de texto.**
- Onde: `simulador.component.html:75-80`.
- O original tem o título "Nível de organização" com as linhas "Hoje" e "Com a TD" (`original/index.html:730-733`). O
  novo tem "Nível de organização hoje" e "Com a TD". Sozinho, o `dt` "Com a TD" perde o contexto para quem navega por
  item da lista.
- A troca das barras por texto está no relatório como decisão. A mudança do rótulo não está.
- Correção opcional: "Nível de organização com a TD", ou registrar a decisão.

**m6. Duas regras novas no botão global afetam o topo.**
- Onde: `_botoes.scss:14-15`.
- `line-height: 1.3` e `text-align: center` são novos no `.botao`; não existiam em `hero.component.scss`. Com isso, os
  botões do topo também mudam. O relatório diz só que o `.botao` "passou" para o arquivo global.
- As suítes E2E do topo continuam passando, ou seja, 58 passed.
- Correção: citar a mudança no relatório.

**m7. O E2E de pré-renderização confere só o `href`.**
- Onde: `e2e/simulador.spec.ts:34-45`.
- RF6.3 é sobre o valor **exibido**. O teste de componente cobre o valor exibido no TestBed, mas não no HTML do
  prerender. Conferi à mão que o `dist` tem "R$ 4.097 – R$ 7.416" (ver acima).
- Correção: no mesmo teste, `expect(html).toContain('R$ 4.097 – R$ 7.416')`, ou conferir o texto com
  `javaScriptEnabled: false`.

**m8. As caixas da tarefa não foram marcadas.**
- Onde: `5_task.md:35-38` e `:52-54`, e `tasks.md` (5.0 ainda `[ ]`).
- As subtarefas e a tarefa continuam abertas. Isso vale se a marcação faz parte do fluxo de `executar-task`, como nas
  tarefas 1.0 a 4.0.
- Correção: marcar depois da aprovação.

**Observação, sem ação.** `ResultadoSimulacao` ganhou `ecoMinAno` e `ecoMaxAno`, que não estão no techspec
(`techspec.md:123`). É uma extensão compatível: o RF6.2 pede a economia anual.

## ✅ Positive Highlights

- **Caracterização feita do jeito certo.** Os valores esperados vêm de uma cópia do original, e não da função nova. O
  relatório ainda registra que um valor escrito de cabeça estava errado e foi corrigido pelo script.
- **Conta fiel:** 438 combinações sem nenhuma diferença, incluindo o texto anual, as horas, os níveis e a mensagem.
- **RF6.3 resolvido de verdade.** O valor fixo errado do original ("R$ 4.000 – R$ 7.200", "24h") deu lugar ao valor
  calculado, já no HTML estático.
- **Ordem das ligações correta.** Em `simulador.component.html:28-31`, `[min]`, `[max]` e `[step]` vêm antes de
  `[value]`. Assim, 80000 não é cortado pelo `max` padrão de 100 do navegador.
- **Acessibilidade bem pensada:**
  - `<label for>` visível;
  - `aria-valuetext` com unidade e plural;
  - o número visual com `aria-hidden`, para não ser lido duas vezes;
  - `role="group"` com `aria-labelledby`;
  - `aria-pressed` com "true" ou "false";
  - o texto "(abre o WhatsApp em nova aba)" para leitor de tela;
  - foco visível de 3 px.
- **44 px sem trilho grosso.** A faixa tem 44 px de altura e o trilho nativo fica fino. A medida confirma.
- **Testes E2E com revert-check que dá para reproduzir.** Reproduzi o de 2 linhas e o de 44 px injetando CSS.
- **Altura dentro da meta O1:** 4.844 px de 5.908. O teste de altura passou a medir a página inteira, que é o que o PRD
  pede.
- **Componente enxuto:** OnPush, signals, `computed()`, tipos fechados (`CampoNumerico`, `Organizacao`) e nenhum
  `any`.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ✅ standalone, OnPush, signals e `computed()`, controle de fluxo `@for` com `track` |
| TypeScript | ✅ sem `any`; um cast `evento.target as HTMLInputElement` aceitável |
| Testing | ⚠️ sólido; falta o extremo por controle (m2) e o texto no E2E de prerender (m7) |

## Recommendations

1. (m1) Fazer o script de evidência gerar tudo o que o relatório mostra, incluindo o caso de 1.200 viagens, e colar a
   saída bruta.
2. (m2) Acrescentar ao `simulacao.spec.ts` os extremos de cada controle, um de cada vez, com valores do script.
3. (m7) Conferir no E2E de prerender também o texto "R$ 4.097 – R$ 7.416".
4. (m3, m6, m5) Ajustar o comentário do spec, citar a mudança de `line-height` e `text-align` no relatório e decidir o
   rótulo "Com a TD".
5. (m4) Opcional: `aria-atomic` e debounce na região viva, ou conferir num leitor de tela real.

## Verdict

**APPROVED WITH OBSERVATIONS.** Os 6 requisitos do F6 estão atendidos e verificados:

| Requisito | Evidência |
|---|---|
| RF6.1: controles e limites | prerender e teste de componente |
| RF6.2: fórmula | 438 casos sem diferença |
| RF6.3: valor no HTML estático | `dist/.../index.html` |
| RF6.4: 44 px e teclado | medida e E2E |
| RF6.5: mensagem e 2 linhas a 320 px | caracterização e medida |
| RF6.6: nota junto do resultado | teste de componente |

Os gates passam: 54 testes de unidade, build, Prettier e 58 testes E2E. Os achados são menores e não bloqueiam a 9.0. O
m1 e o m2 devem ser corrigidos antes de fechar a tarefa, porque mexem na força da evidência.
