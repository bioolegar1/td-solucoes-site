# Relatório da Tarefa 3.0: Shell, conteúdo tipado, SEO base e rotas com prerender

Data: 29/12/2026. Execução local (a Vercel continua adiada pelo usuário).

## O que foi feito

| Item | Onde |
|---|---|
| Tipos `Servico`, `SeoInfo`, `Cliente` e `Depoimento` (com `autorizado: true` literal) | `site/src/app/conteudo/tipos.ts` |
| Dados da empresa: nome, slogan (`original/index.html:900`), descrição (`:9`), WhatsApp `5567992039037` (`:935`) e 5 campos `PENDENTE` | `site/src/app/conteudo/empresa.ts` |
| 4 serviços com títulos e itens de `original/index.html:637-673`, mais `slug` e `seo` | `site/src/app/conteudo/servicos.ts` |
| Clientes e depoimentos vazios | `site/src/app/conteudo/clientes.ts`, `depoimentos.ts` |
| `whatsappUrl(origem, texto?)`, função pura | `site/src/app/shared/whatsapp.ts` |
| Logo do original (`:513-520`), compartilhado pelo cabeçalho e pelo rodapé | `site/src/app/shared/logo.component.ts` |
| `SiteHeaderComponent`, `SiteFooterComponent` e `WhatsappFabComponent` | `site/src/app/layout/` |
| `SeoService`: título, descrição, Open Graph, `twitter:card`, canonical e `noindex` | `site/src/app/core/seo.service.ts` |
| Rotas, prerender dos 4 slugs e `withInMemoryScrolling` com âncoras | `app.routes.ts`, `app.routes.server.ts`, `app.config.ts` |
| Páginas provisórias com H1 e SEO próprio: início, serviço, política e 404 | `site/src/app/features/*` |
| 9 imagens copiadas para `site/public/img/`; o `favicon.ico` do CLI saiu | `site/public/img/` |

O build gera 6 páginas (`Prerendered 6 static routes`):

```
dist/td-site/browser/index.html
dist/td-site/browser/politica-de-privacidade/index.html
dist/td-site/browser/servicos/gestao-administrativa-financeira/index.html
dist/td-site/browser/servicos/gestao-documental/index.html
dist/td-site/browser/servicos/gestao-logistica-operacional/index.html
dist/td-site/browser/servicos/treinamentos-capacitacao/index.html
```

As 9 imagens são iguais às originais: o `sha256sum` de cada par bateu.

## Decisões

- **Mensagem do WhatsApp por origem:** sem texto, vale a mensagem do site antigo (`:937`). Na página de serviço, a
  mensagem cita o serviço ("...gostaria de falar sobre Gestão Documental."). Assim a TD sabe de onde a pessoa veio. A
  origem também vai servir para o evento de métricas da 9.0.
- **Origem `rodape`:** foi acrescentada à lista da 9.0, para o link do WhatsApp no rodapé.
- **Cabeçalho:**
  - Sem link "Contato" e sem botão de contato (RF2.1).
  - No desktop, os links são Solução, Serviços e Simulador, e apontam para `/#âncora`, então funcionam a partir de
    qualquer página. As âncoras nascem na 4.0.
  - No celular o cabeçalho **não é fixo**, ao contrário dos 70 px fixos do site antigo, que tomavam a tela. A partir de
    768 px ele fica `sticky`.
- **Espaço entre "TD Soluções" e "Logísticas":** o compilador do Angular tira o espaço entre os dois `span`, e o nome
  virava "TD SoluçõesLogísticas". O `&ngsp;` mantém o espaço.
- **Cores do logo fixas no SVG:** é a marca, e ela não muda com o tema. O logo tem `aria-hidden`, porque o nome vem em
  texto ao lado.
- **Reserva do botão fixo:** o rodapé tem `padding-bottom: var(--reserva-fab)`, que soma o botão (56 px), duas margens
  e `env(safe-area-inset-bottom)`.
- **Título da página inicial:** "TD Soluções Logísticas | Gestão logística e operacional para transportadoras e
  frotas", com o texto da descrição do original (`:9`).
- **Descrições de SEO dos serviços:** juntam os itens do original em uma frase, cada uma com até 160 caracteres. Estão
  marcadas `REVISAR COM A TD`.
- **`og:image`:** passa a ser `https://tdsolucoeslogisticas.com.br/img/og-image.jpg`, porque as imagens foram para
  `img/`.

## Testes

```
npx ng test --no-watch    Tests 32 passed (9 arquivos)
npx playwright test       26 passed
npm run format:check      exit 0
```

**Unidade:**

- `whatsapp.spec.ts` (5): número, mensagem padrão, codificação de acento, espaço, `&` e quebra de linha, mensagem por
  serviço e slug desconhecido.
- `servicos.spec.ts` (5): slugs decididos, únicos e válidos em URL; itens do original (4, 2, 3 e 4); SEO preenchido,
  único e com até 160 caracteres.
- `seo.service.spec.ts` (4): título, descrição, Open Graph e canonical; página inicial; troca de rota com um só
  canonical; `noindex` liga e desliga.
- `site-header.component.spec.ts` (3): nome da marca em texto, nenhum link de contato e botão de tema.
- `app.spec.ts` (1): moldura completa e o `href` do botão.

**E2E (`e2e/shell.spec.ts`):**

- **Sem JavaScript:** em `/` e em `/servicos/gestao-documental`, o botão tem `href` `https://wa.me/5567992039037?text=...`
  e a marca aparece.
- **Título e canonical:** as 6 páginas respondem 200, cada uma com `<title>` único e canonical igual à própria URL.
- **A 390×844 e 320×568, em `/` e na página de serviço:**
  - a marca aparece;
  - o botão tem 56×56 px e cabe na tela;
  - o botão não cruza nenhuma linha de texto nem nenhum controle;
  - não há rolagem lateral.
- **A 390 e 320 px, no fim da página:** todo texto termina acima do topo do botão.
- **Política de privacidade:** o rodapé leva até ela por clique.

A medida de "não cobre texto" usa o retângulo de cada linha de texto (`Range.getClientRects`) e a caixa inteira de cada
link, botão e campo. A primeira versão usava a caixa do elemento: um `<dd>` com a palavra "PENDENTE" ocupa a largura
toda e "cruzava" o botão sem nenhuma letra embaixo dele.

### Revert-checks

| Teste | Mudança desfeita | Sem a mudança |
|---|---|---|
| `whatsapp.spec` codificação | sem `encodeURIComponent` | 1 failed |
| `whatsapp.spec` mensagem por serviço | mensagem do serviço trocada pela padrão | 1 failed |
| `servicos.spec` slugs | slug repetido | 2 failed |
| `seo.service.spec` canonical | `setAttribute('href')` removido | 3 failed |
| `seo.service.spec` `noindex` | `removeTag` do robots removido | 1 failed |
| `site-header.spec` sem contato | link "Contato" acrescentado | 1 failed |
| `site-header.spec` nome da marca | `&ngsp;` removido | 1 failed |
| E2E sem JavaScript | `href="#"` no botão, como no site antigo (`:906`) | 2 failed |
| E2E título e canonical | `ServicoPage` sem chamar o `SeoService` | 1 failed |
| E2E título e canonical | `getPrerenderParams` devolvendo `[]` | 1 failed |
| E2E botão sem cobrir texto | botão de 48 px no lugar de 56 px | 4 failed (o teste exige 56) |
| E2E fim da página livre | reserva do rodapé trocada por `--espaco-4` | 2 failed |
| E2E política por clique | link trocado por `href="#"` | 1 failed |

Revert-checks refeitos por falha de método:

- **Fim da página:** a primeira versão só procurava texto embaixo do botão e passava sem a reserva, porque a última
  linha do rodapé quebra para a esquerda. Ela passou a exigir que nenhum texto fique abaixo do topo do botão, que é o
  que a reserva garante.
- **Mensagem por serviço e `getPrerenderParams`:** a primeira troca não compilava, então não provava nada. Foram
  refeitas com uma troca válida.
- **Nome da marca e link da política:** no Git Bash, o argumento `/politica-...` virava caminho do Windows, e o trecho
  não era achado. Com `MSYS_NO_PATHCONV=1`, ou com a troca feita à mão, os dois falharam como deviam.

## Correções depois do `task-reviewer` (aprovado com observações, `3_task_review.md`)

| Achado | Correção | Prova |
|---|---|---|
| **Maior:** o E2E "marca visível" passava com o nome escondido, porque o logo bastava para o `toBeVisible` | `toBeVisible()` e `toHaveText()` em `.marca__nome` | Com `.marca__nome { display: none }`: 4 failed |
| A medida "não cobre texto" não tinha revert-check do cruzamento (o de 48 px só derrubava o tamanho) | — | Botão a 12rem do topo: falha "/servicos/gestao-documental a 390 px", onde o H1 longo fica embaixo dele. Nas outras combinações a página provisória não tem texto nessa altura |
| Âncoras do cabeçalho com ids novos | Ids do site antigo (`original/index.html:524-529`): `#desafio`, `#solucoes`, `#simulador`. A 4.0 cria as seções com esses ids | — |
| Canonical gravado em página `noindex` | Página com `indexar: false` remove o canonical | `seo.service.spec.ts`: falhou antes da mudança |
| Faltavam `og:image:width/height/alt` e `twitter:title/description/image` do original (`:20-26`) | Acrescentados | `seo.service.spec.ts`: falhou antes da mudança |
| Comentário de `empresa.ts` citava `:9` | Corrigido para `:18` (`og:description`) | — |
| Mensagem por serviço sem marca de revisão | `REVISAR COM A TD` em `whatsapp.ts` | — |
| `servicos.spec` só conferia contagens | Confere título e cada item do original | — |
| Links que abrem nova aba sem aviso | Botão fixo: "Falar no WhatsApp (abre em nova aba)"; no rodapé, o aviso fica em texto só para leitor de tela | — |

Ficam para as próximas tarefas:

- **8.0:** a `ServicoPage` lê o slug do `snapshot` no construtor. Se o roteador reaproveitar o componente entre dois
  serviços, o H1 e o SEO ficariam os da página anterior. Hoje não há link de serviço para serviço. Não reproduzi.
- **4.0:** link "pular para o conteúdo".
- **Visual:** no desktop, o link do WhatsApp do rodapé fica cerca de 10 px abaixo dos outros valores, por causa da
  altura mínima de 44 px do alvo.

Resultado final: `ng test` 32 passed, `npx playwright test` 26 passed.

## Conferência visual

Prints em `evidencias/3/`: página inicial e página de serviço, nos temas claro e escuro, a 390, 320 e 1440 px (12
arquivos).

## Pendências

- **Dados da TD** (`empresa.ts`): razão social, CNPJ, região, e-mail e prazo de resposta seguem `PENDENTE` e aparecem
  assim no rodapé. A 10.0 falha enquanto continuarem assim.
- **404:** a rota `**` mostra a `NaoEncontradaPage`, mas o build não gera um `404.html`. O status 404 e o `vercel.json`
  ficam para a 8.0.
- **Slug desconhecido** em `/servicos/:slug`: mostra "Serviço não encontrado" com `noindex`. A troca pela 404 é da 8.0.
