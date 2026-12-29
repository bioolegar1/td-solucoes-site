# Review: Task 4.0 - Página inicial (topo, problema e solução, serviços, prova)

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 4_task.md
**Task Type**: Frontend
**Status**: APPROVED WITH OBSERVATIONS (2ª revisão; a 1ª, abaixo, era CHANGES REQUESTED)

## 2ª revisão (2026-12-29)

### Evidência própria (em `site/`)

```
npx ng test --no-watch    Test Files 12 passed (12) · Tests 38 passed (38)
npx ng build              Prerendered 6 static routes. Application bundle generation complete.
npm run format:check      All matched files use Prettier code style!
npx playwright test       49 passed (13.6s)
```

Também rodei um script Playwright meu contra o build, na porta 4301, sem alterar o projeto. Mediu o botão fixo no início
e no fim de cada página, e o cruzamento com texto e controles quando ele aparece.

| Cenário | `/` | serviço | política | 404 |
|---|---|---|---|---|
| sem JS, 390×844 e 320×568 | escondido no início e no fim | escondido | escondido | não medido (ver n. 5) |
| JS, 390×844 | escondido no início; no fim, visível e sem cruzar nada | rola 0: visível já no início, sem cruzar nada | rola 21: escondido no início; no fim, visível e sem cruzar nada | rola 21: escondido no início (rota aberta pelo router) |
| JS, 320×568 | igual a 390 | rola 291: escondido no início; no fim, visível e sem cruzar nada | igual ao serviço | — |

Outras medidas:

- **Limiar:** a 390×844 em `/`, o botão está escondido em `scrollY` 421 e visível em 423, ou seja, em meia tela.
- **Rota nova:** depois de navegar do fim de `/` para a política pelo rodapé, `scrollY` volta a 0 e o botão some. O
  `ResizeObserver` reconferiu.
- **Bundle bloqueado:** o botão fica escondido, que é a regra declarada.

### Achados da 1ª revisão

| Achado | Situação | Base |
|---|---|---|
| M1. Sem JS, o botão cobria texto e a chamada | **Resolvido.** Sem JS o botão não aparece. Com JS, nunca cruza texto (tabela acima) | `whatsapp-fab.component.ts:58-62`; `com-js` sumiu de `src/` e `e2e/` (grep vazio) |
| M2. Asserção condicional | **Resolvido.** Os dois ramos de `shell.spec.ts:109-124` afirmam algo, e os dois rodam: serviço a 390 cai no ramo visível, o resto no escondido. Sem JS, `toBeHidden` mais o link visível no `main`/`footer` (`:21-26`) | leitura do spec e a matriz medida |
| 1. Botão nunca aparecia em página curta | Resolvido: aparece no fim (condição de 16 px, `:76-77`) | medida da política |
| 2. Botão sumia com o bundle bloqueado | Agora é a regra declarada, igual ao caso sem JS | medida |
| 3. Textos trocados | Resolvido: "Ver soluções" (`hero.component.html:15`), "Nossas soluções" (`servicos-resumo.component.html:4`) e "Soluções" no menu (`site-header.component.ts:23`), como em `original/index.html:525, :567, :631` | leitura |
| 4. `#topo` como id do original | Resolvido no relatório, que agora cita `#hero`, `#valor` e `#modalidade` | relatório |
| 5. `scroll-margin-top` | Resolvido: `section[id]` (`home.page.ts:29-31`) | leitura |
| 6. Comentário do hero | Resolvido (`hero.component.scss:100-101`) | leitura |
| 7. `aspect-ratio` fixo | Removido: a proporção sai do `width`/`height` de cada foto | leitura |
| 8. Revert-checks faltando | Registrados no relatório. Não os reproduzi, porque a instrução era não alterar código | relatório |

### Observações que ficam (nenhuma bloqueia)

1. **🟡 Sem JS não há acesso fixo ao contato (RF2.1).**
   - A troca está registrada no relatório como "aceita". Ela é razoável: o topo e o rodapé têm o link completo, e o
     RF2.2 fica cumprido.
   - Mesmo assim, ela muda um requisito do PRD e a regra da 3.0. Quem decide é o dono do produto, não quem executa.
     Confirme com o usuário ou registre no PRD.
2. **🟢 Linha velha no relatório.** `4_task_relatorio.md:99-100` ainda diz "Sem JavaScript, fica visível". Isso
   contradiz a regra final.
3. **🟢 404 no relatório.** `4_task_relatorio.md:45` diz que o 404 "o mostra logo". Medi o 404 aberto pelo router a
   390×844: a página rola 21 px e o botão fica escondido até o fim, como na política.
4. **🟢 O ramo "visível" de `shell.spec.ts:111-124` depende do serviço provisório não rolar a 390×844.**
   - Quando a 6.0 encher essa página, nenhuma página da matriz cai mais nesse ramo. A medida de cruzamento com o botão
     visível na primeira tela deixa de rodar sem nenhum aviso.
   - O teste da política (`:177-184`) também só confere a visibilidade, sem cruzamento.
   - Sugestão:
     - fixar uma página que não rola (o 404) para o ramo visível;
     - afirmar o cruzamento também no fim da política.
5. **🟢 Fora do escopo: o servidor local não tem `404.html`.** `scripts/servidor-local.mjs:79` procura
   `dist/td-site/browser/404.html`, que o build não gera. Uma URL desconhecida devolve o texto "Não encontrado", sem a
   página Angular. Vale ver isso na tarefa do 404 ou da publicação.

### Veredito da 2ª revisão

**APPROVED WITH OBSERVATIONS.**

- Os dois maiores da 1ª revisão estão resolvidos e conferidos por medida própria: o botão não cruza texto em nenhum
  cenário medido, com ou sem JS. Os menores também.
- Antes do commit:
  - corrigir as duas frases do relatório (n. 2 e 3);
  - levar ao usuário a troca do RF2.1 sem JS (n. 1).
- O n. 4 pode ir para a 6.0.

---

# 1ª revisão (histórico)

## Summary

A página inicial está montada na ordem do PRD, com textos fiéis ao `original/index.html`, foto do Thiago uma vez só,
imagens com `width`/`height`/`lazy`, e o conteúdo cabe no orçamento (2.896 px a 390×844, medido por mim). Os quatro
comandos de validação passam na minha máquina.

O problema está na decisão do botão fixo do WhatsApp. Com JavaScript, ele fica escondido na primeira tela. Sem
JavaScript, ele continua visível e **cobre texto e a chamada principal** na primeira tela, o que quebra o RF2.2. Nenhum
teste pega isso: o teste de sobreposição da 3.0 virou condicional e, com JavaScript, nunca chega a medir. São dois
problemas maiores, um no produto e outro no teste, e a correção é pequena.

## Evidência própria (rodada nesta revisão, em `site/`)

```
npx ng test --no-watch    Test Files 12 passed (12) · Tests 38 passed (38)
npx ng build              Prerendered 6 static routes. Application bundle generation complete.
npm run format:check      All matched files use Prettier code style!
npx playwright test       49 passed (13.0s)
```

Medidas extras: script Playwright próprio contra o build servido por `scripts/servidor-local.mjs` na porta 4301, no
Chrome, sem alterar o projeto.

| Medida | Resultado |
|---|---|
| Altura a 390×844 (`main` / página) | 2896 / 3586 px. Seções: topo 552, desafio 928, soluções 863, simulador 0, equipe 553, contato 0 |
| Sem JS, `/`, 390×844: textos sob o botão fixo | 2 linhas do subtítulo do Desafio ("Frota rodando, prazos apertados…", y=796 e y=825) |
| Sem JS, `/`, 320×568: alvos sob o botão fixo | **"Solicitar diagnóstico"** (x=16, y=519, 243×46) |
| Sem JS, `/`, 320×844 | 2 linhas do subtítulo do Desafio |
| Sem JS, `/servicos/gestao-documental` (as 3 medidas) | nada coberto |
| Com JS, páginas curtas (`/politica-de-privacidade` rola 21 px; serviço e 404 rolam 0 px) | o botão fixo **nunca aparece**, nem depois de rolar até o fim |
| Inline roda, mas `main-*.js`/`chunk-*.js` bloqueados | o botão fixo fica escondido para sempre |
| Link "Pular" pré-renderizado | `/` → `href="/#conteudo"`; serviço → `href="/servicos/gestao-documental#conteudo"`. Tab+Enter no serviço: URL `…#conteudo`, foco em `MAIN` |
| "Ver serviços" | leva a `/#solucoes`, com a seção a 38 px do topo |

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| site/src/app/layout/whatsapp-fab/whatsapp-fab.component.ts | ❌ | 1 major, 2 minor |
| site/src/index.html | ⚠️ | (ligado ao major acima) |
| site/e2e/shell.spec.ts | ❌ | 1 major |
| site/src/app/features/home/hero/hero.component.html | ⚠️ | 1 minor |
| site/src/app/features/home/hero/hero.component.scss | ⚠️ | 1 minor (comentário) |
| site/src/app/features/home/home.page.ts | ⚠️ | 1 minor |
| site/src/app/features/home/problema-solucao/* | ✅ | 0 |
| site/src/app/features/home/servicos-resumo/* | ⚠️ | 1 minor |
| site/src/app/features/home/prova/* | ⚠️ | 1 minor |
| site/src/app/features/home/home.page.spec.ts | ✅ | 0 |
| site/src/app/conteudo/dores.ts, equipe.ts, tipos.ts | ✅ | 0 |
| site/src/app/app.html, app.ts, app.scss | ✅ | 0 |
| site/src/styles/_base.scss | ✅ | 0 |
| site/src/app/shared/card/card.component.scss, section-header.component.scss | ✅ | 0 |
| site/src/app/layout/site-footer/* | ✅ | 0 |
| site/src/app/features/{politica,servico,nao-encontrada}/*.page.ts | ✅ | 0 |
| site/e2e/home.spec.ts | ⚠️ | 1 minor |
| site/e2e/apoio/medidas.ts | ✅ | 0 |
| site/e2e/esqueleto.spec.ts | ✅ | 0 |
| site/package.json | ✅ | 0 |
| tasks/prd-redesign-site/4_task_relatorio.md | ⚠️ | 2 minor |

## Issues Found

### 🔴 Critical Issues

Nenhum problema crítico encontrado.

### 🟡 Major Issues

**M1. Sem JavaScript, o botão fixo cobre texto e a chamada principal na primeira tela (RF2.2).**
`site/src/app/layout/whatsapp-fab/whatsapp-fab.component.ts:58` esconde o botão só com `html.com-js`
(`site/src/index.html:24`). Sem JS ele fica sempre visível, o que o relatório apresenta como algo bom. O próprio
relatório diz que, a 390×844, "qualquer texto largo nessa altura seria coberto". Minhas medidas confirmam: a 390×844 e
a 320×844, o botão cobre duas linhas do subtítulo do Desafio. A 320×568, cobre o botão **"Solicitar diagnóstico"**. O
RF2.2 vale "medido a 390 e 320 px" e não abre exceção para quem está sem JS. O RF2.3 trata o caso sem JS como
obrigatório. Na 3.0 o layout era o mesmo com e sem JS, então o teste com JS cobria os dois casos. Agora a mudança criou
um caminho sem cobertura.
Algumas saídas possíveis, a decidir:
- esconder o botão na primeira tela também sem JS, com CSS puro. Por exemplo, uma animação ligada à rolagem
  (`animation-timeline: scroll()`), atrás de `@supports`;
- reservar no topo, sem JS, o espaço do botão, com `html:not(.com-js)`, como o rodapé já faz;
- aceitar o risco como decisão registrada, com a medida mostrando o que fica coberto.

**M2. O teste de sobreposição da 3.0 ficou vazio: o RF2.2 não tem mais teste.**
Em `site/e2e/shell.spec.ts:101-111`, o `if (await fabLink.isVisible())` deixa a asserção condicional. Com JS, o botão
está sempre escondido na primeira tela, então o bloco nunca roda e o teste passa com qualquer layout. O caso sem JS
(`describe('sem JavaScript')`, linha 12) só confere `href` e visibilidade e não mede sobreposição. É por isso que o M1
passou com 49 testes verdes. Pela regra do revert-check, o teste não falharia se o layout voltasse a cobrir texto. Para
corrigir:
- com JS, afirmar `toBeHidden()` na primeira tela, que já existe na linha 156, e medir sobreposição depois de rolar;
- sem JS, rodar `textosNaPrimeiraTela` contra o botão a 390×844 e 320×568. Esse teste hoje falharia, pelas medidas
  acima.

### 🟢 Minor Issues

1. **Botão fixo nunca aparece em página curta, com JS.**
   - Onde: `whatsapp-fab.component.ts:76`. A regra `scrollY > innerHeight / 2` nunca é cumprida quando a página rola
     menos que meia tela: política (21 px), serviço provisório e 404 (0 px).
   - Efeito: nessas páginas não há acesso fixo (RF2.1). O contato fica só no rodapé, que por ora está na tela.
   - O relatório diz que "RF2.2 fica atendido na primeira tela de qualquer página", mas não diz que o botão some nessas
     páginas. Também não registra para a 6.0 que a página de serviço precisa de um contato na primeira tela.
   - Sugestão: mostrar o botão quando a página não tem o que rolar, ou registrar como pendência da 6.0.
2. **O botão some de vez se o bundle não carregar.**
   - Onde: `index.html:24` marca `com-js` antes do Angular. Se `main-*.js` falhar (rede, bloqueador), o botão fica
     escondido para sempre (medido com as rotas bloqueadas).
   - Sugestão: marcar a classe no próprio componente, no `afterNextRender`, ou tirá-la com um fallback por timeout.
     Repare que tirar do inline traz de volta o pisca que a decisão quis evitar. Quem decide é o dono da decisão.
3. **"Ver serviços" no lugar de "Ver soluções".**
   - Onde: `hero.component.html:15` e o rótulo "Serviços" em `servicos-resumo.component.html:4`. No original, as
     linhas são `:567` ("Ver soluções") e `:631` ("Nossas Soluções").
   - A regra é texto do original sem inventar. A troca pode ser boa, porque o cabeçalho da 3.0 já usa "Serviços", mas
     não está registrada como decisão no relatório.
4. **`#topo` não é "o mesmo id do site antigo".**
   - O relatório (tabela "O que foi feito") diz que é. No original o topo é `id="hero"` (`original/index.html:555`).
   - Um link antigo `/#hero` cai no topo de qualquer jeito, então o efeito é nulo, mas a afirmação está errada.
   - `#valor` (`:752`) e `#modalidade` (`:807`) também deixam de existir. É coerente com o RF1.3, mas não está dito.
5. **`scroll-margin-top` só nas seções `.secao-home`.**
   - Onde: `home.page.ts:31`. Não vale para `#simulador` e `#contato`, que hoje estão vazias.
   - O cabeçalho só é sticky a partir de 768 px. Quando a 5.0 e a 7.0 preencherem essas seções, a âncora vai parar
     embaixo do cabeçalho no desktop. Vale aplicar a classe ou a regra já agora.
6. **Comentário errado em `hero.component.scss:100-101`.**
   - O comentário fala do texto em 16 px "no celular", mas fica em cima da media query `min-width: 768px`, que trata
     do desktop.
   - Ele também justifica o layout pelo botão fixo a 320×568. Com o botão escondido na primeira tela, esse motivo
     deixou de valer com JS, e sem JS não se cumpre (M1).
7. **`aspect-ratio: 500 / 600` fixo.**
   - Onde: `prova.component.scss:43`. As fotos têm 500×608 e 500×593 (`equipe.ts:9,15`).
   - Com `object-fit: cover`, o efeito visual é mínimo, mas o número não vem de nenhum arquivo. Daria para usar
     `[style.aspect-ratio]` com os dados de `Pessoa.foto`.
8. **Testes sem revert-check registrado.**
   - Quais: "tem um único H1" (`home.page.spec.ts:16`), "as âncoras do site antigo" (`home.spec.ts:127`), "primeira
     tela tem a proposta…" (`home.spec.ts:33`), "sem rolagem lateral" (`home.spec.ts:67`) e "com clientes e
     depoimentos" (`prova.component.spec.ts:24`).
   - Não estão na tabela de revert-checks do relatório. Pela regra do usuário, ou se registra a falha sem a mudança,
     ou eles não contam como base.
   - Não reproduzi os 12 revert-checks listados: a instrução desta revisão era não alterar código.
9. **A dor cita a frente, mas não leva a ela.**
   - Onde: `problema-solucao.component.html:15-17`. A frente aparece como texto, sem link para `/servicos/<slug>`,
     que já está em `dor.servico`.
   - A tarefa não exige o link. Fica como melhoria opcional, que somaria alvos de 44 px e altura.

## ✅ Positive Highlights

- **Textos fiéis.** Conferi contra `original/index.html` o rótulo, o H1 e o parágrafo do topo (`:561-563`), o título
  e o texto do Desafio (`:613-614`), as 4 dores (`:618-621`), o título e o texto das soluções (`:632-633`), o
  primeiro item de cada frente (`:640, :649, :656, :664`) e a equipe (`:784-801`). "Atendimento remoto ou híbrido"
  existe no original (`:834`).
- **Ordem e ids** conferidos por unidade e E2E. Simulador e contato estão reservados.
- **Uma ocorrência de cada frase.** "remoto ou híbrido" e "sob medida" aparecem no máximo 1 vez. Sem marquee, sem a
  faixa de números e com a foto do Thiago uma vez só.
- **Orçamento cumprido** com folga de 104 px, e o caminho até ele está registrado (3.886, 3.081, 2.929 e 2.896).
- **Link "Pular" correto** com `<base href="/">`. O `href` sai por rota no HTML pré-renderizado, e o `main` recebe o
  foco (medido).
- **Nova aba anunciada** por `.so-leitor`, e o nome acessível começa pelo rótulo visível (WCAG 2.5.3).
- **Limpeza.** `.so-leitor` foi centralizado em `_base.scss` e o rodapé deixou de repetir a regra. O detector de texto
  passou a ignorar a caixa de 1 px, com justificativa.
- **`e2e/apoio/medidas.ts` reaproveitável.** Axe com tags WCAG 2.0/2.1/2.2 AA. As dependências estão em versão exata.
- **Angular moderno.** Componentes standalone e OnPush, `input()`, `signal`, `toSignal`, `afterNextRender` com
  `DestroyRef` e listener `passive`, e controle de fluxo `@if`/`@for` com `track`. Nenhum `any`.
- **Prints nos dois temas**, a 320, 390 e 1440 px. Conferi o de 390 no tema escuro.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A |
| Angular 22 | ✅ |
| TypeScript | ✅ |
| Testing | ⚠️ (M2: asserção condicional que nunca roda; revert-checks faltando, item 8) |

## Recommendations

1. **(M1 + M2, antes do commit)** Escrever primeiro o teste sem JS de sobreposição, a 390×844 e 320×568. Ele deve
   falhar hoje. Depois, escolher a saída para o botão sem JS e mostrar o teste passando.
2. **(M2)** Trocar o `if (isVisible())` de `shell.spec.ts:102` por duas asserções sem condição: escondido na primeira
   tela com JS e, depois de rolar, sem cruzar texto.
3. **(Minor 1)** Decidir o comportamento em página curta e registrar a pendência para a 6.0.
4. **(Minor 3, 4)** Corrigir o relatório: `#topo` no lugar de `#hero`, e "Ver serviços"/"Serviços" como decisão.
5. **(Minor 5, 6, 7)** Ajustes pequenos de CSS e comentário.
6. **(Minor 8)** Completar a tabela de revert-checks.

## Verdict

**CHANGES REQUESTED.** A página inicial em si está boa: ordem, textos, foto única, imagens, orçamento, 14/44 px e axe
estão certos e conferidos. O que trava é o efeito colateral da mudança no botão fixo. Ela tirou o RF2.2 da cobertura de
teste, e o caso sem JS, que o relatório anuncia como atendido, cobre a chamada principal a 320×568. Corrigidos o M1 e o
M2, com o revert-check do novo teste, a tarefa fica em condição de aprovação.
