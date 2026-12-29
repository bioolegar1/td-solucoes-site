# Relatório da Tarefa 4.0: Página inicial (topo, problema e solução, serviços, prova)

Data: 29/12/2026. Execução local.

## O que foi feito

| Seção | Id | Onde | Origem do texto |
|---|---|---|---|
| Topo | `#topo` | `features/home/hero/` | `original/index.html:561-563`; "Solicitar diagnóstico" de `:566` |
| Problema e solução | `#desafio` | `features/home/problema-solucao/`, `conteudo/dores.ts` | título e texto `:612-614`, dores `:618-621` |
| Serviços (resumo) | `#solucoes` | `features/home/servicos-resumo/` | título e texto `:632-633`, frentes `:637-673` |
| Simulador | `#simulador` | espaço reservado (5.0) | — |
| Prova | `#equipe` | `features/home/prova/`, `conteudo/equipe.ts` | título `:784`, equipe `:786-801` |
| Contato | `#contato` | espaço reservado (7.0) | — |

Também entram:

- o link "Pular para o conteúdo", com o `main` focável;
- as classes globais `.envoltorio` (largura do conteúdo), `.pagina` e `.so-leitor`;
- o `@axe-core/playwright` 4.14.1 (publicado em 24/11/2026) e o `axe-core` 4.14.1 (16/11/2026), em versão exata;
- `e2e/apoio/medidas.ts`, com as medidas de texto, alvo, rolagem lateral e axe, para a 8.0 e a 10.0 reaproveitarem.

**Saem:** o marquee, a faixa de números ("3 frentes", "24/7", "100%", "2 especialistas"), a seção Modalidade (virou a
linha "Atendimento remoto ou híbrido" no topo) e o "Sob medida à frota".

## Decisões

- **Foto do Thiago:** só na equipe (`thiago-team.jpg`). O `thiago-hero.jpg` não aparece na página inicial.
- **Fundo do topo:** a foto da estrada (`log-highway.jpg`) fica coberta por 90% do fundo do tema, nos dois temas
  (RF3.3). O texto fica com o contraste medido sobre `--cor-fundo`.
- **Dor ligada à frente:** cada card de dor diz qual frente resolve: retrabalho ligado a treinamentos, controle à
  logística, documento à documental e custo à administrativa. A ligação é decisão minha, marcada `REVISAR COM A TD` em
  `conteudo/dores.ts`.
- **Resumo dos serviços:** cada frente mostra o título, que é o link, e o primeiro item do original. A lista completa
  fica na página do serviço. Com todos os itens, a seção tinha 1.506 px e estourava o orçamento.
- **Numeração:** Desafio, Serviços e Quem conduz são `01`, `02` e `03`, pelo contador CSS. O simulador e o contato
  entram na sequência nas tarefas 5.0 e 7.0.
- **Espaço no celular:** seções com 32 px de respiro abaixo de 768 px (48 px acima), card com 16 px (24 px acima),
  Desafio em 2 colunas a partir de 360 px, e texto de apoio do topo em 16 px.
- **Botão fixo do WhatsApp começa escondido** (regra final, depois da 1ª revisão). A 390×844, o subtítulo do Desafio
  caía no canto inferior direito da primeira tela, embaixo do botão. Qualquer texto largo nessa altura seria coberto,
  então mexer no layout não resolvia. O JavaScript mostra o botão:
  - depois de rolar meia tela;
  - no fim da página, onde a reserva do rodapé (3.0) garante que ele não cobre texto. Por isso a página que não rola
    (hoje, o serviço provisório a 390×844) o mostra logo. A política e a 404 rolam 21 px e o mostram ao chegar no
    fim.
  - **Sem JavaScript, ou se o bundle não carregar, ele não aparece.** O contato continua no topo e no rodapé, com o
    link completo no HTML (RF2.3). É a troca aceita para cumprir RF2.2 sem depender de JavaScript.
  - Isso muda a regra da 3.0, em que o botão aparecia sempre.
- **Textos do original mantidos:** "Ver soluções" (`:567`), rótulo "Nossas soluções" (`:631`) e o item de menu
  "Soluções" (`:525`).
- **Ids:** `#desafio`, `#solucoes`, `#simulador`, `#equipe` e `#contato` são os do site antigo. O topo virou `#topo`
  (no original era `#hero`, `:555`). `#valor` (Diferenciais) e `#modalidade` deixam de existir, porque as seções
  foram absorvidas (RF1.1 e RF1.3).
- **Link "Pular para o conteúdo":** aponta para a própria rota (`/servicos/x#conteudo`) e não para `#conteudo` solto.
  Com `<base href="/">`, o `#conteudo` levaria à página inicial.

## Altura medida (Chrome, build servido localmente)

| Largura | Conteúdo (`main`) | Página inteira |
|---|---|---|
| 390×844 | **2.896 px** (orçamento da tarefa: 3.000) | 3.586 px |

Seções a 390 px (medição intermediária): topo 585, Desafio 928, Serviços 863, Quem conduz 553. Os 2.312 px que sobram
até a meta O1 (5.908 px) ficam para o simulador e o contato.

Caminho até o orçamento: 3.886 px na primeira versão, depois 3.081, 2.929 e 2.896.

## Testes

```
npx ng test --no-watch    Tests 38 passed
npx playwright test       49 passed
npm run format:check      exit 0
```

**Unidade:**

- `prova.component.spec.ts` (3): sem clientes nem depoimentos, nenhum título nem bloco vazio; com dados, os dois
  blocos; fotos da equipe com `width`, `height`, `loading="lazy"` e `alt`.
- `servicos-resumo.component.spec.ts` (1): 4 links com os slugs certos e 4 `app-card`.
- `home.page.spec.ts` (2): ordem `topo, desafio, solucoes, simulador, equipe, contato` e um único H1.

**E2E `e2e/home.spec.ts`, nos dois temas:**

- orçamento de altura a 390×844;
- H1, "Solicitar diagnóstico" e "Atendimento remoto ou híbrido" na primeira tela;
- a 320 e 390 px: nenhum texto abaixo de 14 px, nenhum alvo abaixo de 44 px e 0 violações `serious` ou `critical` no
  axe (WCAG 2.0, 2.1 e 2.2 AA);
- sem rolagem lateral a 320, 390, 768 e 1440 px.

**E2E `e2e/home.spec.ts`, sem tema:**

- "remoto ou híbrido" e "sob medida": no máximo 1 vez cada;
- foto do Thiago 1 vez, sem marquee e sem os números genéricos;
- imagens com `width` e `height`, e `lazy` fora da primeira tela;
- os 6 ids do site antigo existem;
- "Pular para o conteúdo" é o primeiro do teclado e foca o `main`.

**E2E `e2e/shell.spec.ts`:**

- na página que rola, o botão fixo começa escondido e aparece ao rolar meia tela, com 56 px;
- na página que não rola, aparece logo e não cruza texto;
- na política, que rola 21 px, aparece ao chegar no fim;
- sem JavaScript, fica escondido, e o link continua no HTML.

### Revert-checks

| Teste | Mudança desfeita | Sem a mudança |
|---|---|---|
| orçamento | lista completa de itens no resumo | 2 failed |
| frases repetidas | "sob medida" e "remoto ou híbrido" a mais no topo | 1 failed |
| foto do Thiago | `thiago-hero.jpg` no topo | 1 failed |
| `lazy` (E2E e unidade) | `loading="lazy"` removido das fotos | 1 failed em cada |
| axe | `alt` removido das fotos | 2 failed |
| prova sem item | `@if (clientes().length > 0)` trocado por `@if (true)` | 1 failed |
| links do resumo | `/servico/` no lugar de `/servicos/` | 1 failed |
| ordem das seções | seção `#equipe` removida | 1 failed |
| texto ≥ 14 px | formação da equipe em 0,75rem | 2 failed |
| alvo ≥ 44 px | `min-height` do link do serviço removido | 2 failed |
| botão fixo escondido na primeira tela e sem JS | regra `.fab:not(.fab--visivel)` desligada (botão sempre visível) | 6 failed |
| botão no fim da página curta | condição `fim - scrollY <= 16` removida | 2 failed |
| único H1 | segundo `<h1>` na prova | 1 failed |
| âncoras | `id="contato"` removido | 1 failed |
| primeira tela | linha da modalidade empurrada 900 px para baixo | 2 failed |
| rolagem lateral | lista de serviços com `min-width: 1600px` | 8 failed |
| prova com dados | bloco de depoimentos com `@if (false)` | 1 failed |
| pular para o conteúdo | `tabindex="-1"` do `main` removido | 1 failed |

Ajustes de método durante a tarefa:

- O detector "texto embaixo do botão" (3.0) e o de "texto < 14 px" contavam o texto `.so-leitor`: o nó de texto
  devolve o retângulo inteiro mesmo recortado na caixa de 1 px. Os dois agora ignoram texto cujo pai tem 1×1 px.
- O teste de prerender da 1.0 (`esqueleto.spec`) procurava o H1 provisório e passou a procurar o H1 do topo.

## Correções depois do `task-reviewer` (1ª revisão: mudanças pedidas, `4_task_review.md`)

| Achado | Correção |
|---|---|
| **M1.** Sem JavaScript, o botão fixo cobria texto e o botão do topo | Botão escondido por padrão; o JavaScript o mostra ao rolar ou no fim da página |
| **M2.** RF2.2 sem teste (o `if (isVisible)` nunca rodava) | `shell.spec` sem condição de visibilidade. Página que rola: botão escondido. Página que não rola: visível e sem cruzar texto. Sem JavaScript: escondido, com o link no HTML |
| Botão nunca aparecia em página curta | Aparece no fim da página (E2E "na página que mal rola") |
| Botão sumia se o bundle não carregasse | Sem `com-js`: com bundle bloqueado vale o mesmo que sem JavaScript |
| Textos trocados | "Ver soluções", "Nossas soluções" e "Soluções", como no original |
| `#topo` dito como id do original | Corrigido acima |
| `scroll-margin-top` só nas seções com conteúdo | Vale para toda `section[id]` |
| Comentário errado no `hero.component.scss` | Corrigido |
| `aspect-ratio` fixo nas fotos | Removido: vale a proporção de cada arquivo, pelos `width` e `height` |
| Testes sem revert-check | Feitos (linhas novas na tabela acima) |

O revert-check da rolagem lateral com o H1 largo passou na primeira tentativa, porque o topo tem `overflow: hidden`. Foi refeito na lista de serviços, e aí falhou.

Resultado depois das correções: `ng test` 38 passed, `npx playwright test` 49 passed, `format:check` exit 0.

## Conferência visual

Prints em `evidencias/4/`, nos temas claro e escuro, a 390, 320 e 1440 px: a primeira tela e a página inteira, com as
fotos carregadas (12 arquivos).

## Pendências

- Clientes e depoimentos estão vazios, à espera da TD. Os blocos aparecem sozinhos quando entrarem em `conteudo/`.
- A ligação dor e frente e o resumo de cada frente (primeiro item) precisam do ok da TD.
- A medida da página inteira (O1 ≤ 5.908 px) é refeita na 10.0, com o simulador e o contato.

## Decisão do usuário (29/12/2026)

Perguntado sobre a troca do RF2.1, o usuário escolheu "Manter assim": o botão fixo fica escondido na primeira tela e
sem JavaScript. A decisão foi registrada no PRD, logo abaixo do RF2.1.

Observações da 2ª revisão que ficam para depois:

- **6.0 ou 8.0:** o ramo "visível" do `shell.spec` depende do serviço provisório não rolar a 390×844. Quando a página
  de serviço ganhar conteúdo, trocar esse ramo pela 404 e medir o cruzamento no fim da política.
- **8.0:** o servidor local procura `404.html`, que o build ainda não gera.

## Ajuste pedido pelo usuário depois da 8.0 (29/12/2026): foto do Thiago no topo

"Quero manter a foto do cara no começo igual estava no outro." Perguntado, o usuário escolheu:

- **Foto no topo só a partir de 768 px**, ao lado do texto, como no site antigo (`original/index.html:578-595`), com
  moldura, cantos dourados e selo "Thiago Braga / Especialista em Logística". No celular o topo fica sem foto. Com
  `display: none` e `loading="lazy"`, o celular nem baixa a imagem (medido: 0 requisições a `thiago-hero.jpg` a 390
  px, 1 a 768 e a 1440).
- **A equipe mantém a foto pequena**: no tablet e no PC, o Thiago aparece duas vezes. O RF1.4 foi atualizado no PRD.

**Decisões:**

- O ponto verde "Disponível p/ novas operações" do original, que pulsava sem parar, não entrou (RF4.5).
- O segundo canto dourado ficou no alto, à direita. No original ele ficava embaixo, quase todo escondido pelo selo.
- O selo usa os tokens `--cor-sobre-foto-*`, iguais nos dois temas, porque fica sempre sobre a mesma foto.
- O texto do topo passou a alinhar com o logo e com as seções: 144 px a 1440 e 16 px a 390. Antes começava 24 px
  mais à esquerda.

**Medidas:** a altura a 390×844 não mudou (5.895 px no E2E, meta 5.908). `npx playwright test`: 95 passed.

**Revert-checks:** foto escondida também no desktop: o teste "no tablet e no PC" falha. Foto visível no celular: o
teste "topo fica sem foto" falha.

Prints em `evidencias/4-foto/`, nos dois temas, a 768 e 1440 px.
