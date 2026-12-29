# Tarefa 3.0: Shell, conteúdo tipado, SEO base e rotas com prerender

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa monta a moldura de todas as páginas:

- cabeçalho com a marca visível também no celular;
- rodapé com os dados da empresa;
- **único** botão fixo de contato (WhatsApp), com o link completo no HTML estático.

Também cria os arquivos de conteúdo tipados, o `SeoService` e as rotas, com o prerender das 4 páginas de serviço
(ainda com corpo provisório). Atende RF2.1–RF2.3, RF2.6, RF5.1, RF10.2 e RF10.4.

**Tipo:** Frontend

**Tecnologias:** Angular 22

<requirements>
- `conteudo/empresa.ts`:
  - WhatsApp `5567992039037` (de `original/index.html:935`);
  - campos de razão social, CNPJ, região, e-mail público e prazo de resposta.
  - Enquanto a TD não fornecer os valores, eles ficam como `PENDENTE` e a 10.0 falha se algum continuar assim.
- `conteudo/servicos.ts` com os 4 serviços e os itens de `original/index.html:637-673`, mais `slug` e `seo`. Os slugs
  ficam assim (decisão): `gestao-logistica-operacional`, `gestao-administrativa-financeira`, `gestao-documental`,
  `treinamentos-capacitacao`.
- `conteudo/clientes.ts` e `conteudo/depoimentos.ts` com o tipo `autorizado: true` literal. Começam vazios.
- `shared/whatsapp.ts` com a função pura `whatsappUrl(origem, texto?)`, que devolve `https://wa.me/5567992039037?text=...`.
- `WhatsappFabComponent`:
  - `position: fixed`, `env(safe-area-inset-bottom)`, alvo de 56 px e nome acessível;
  - o `href` precisa estar no HTML pré-renderizado;
  - a página reserva espaço no fim para o botão não cobrir conteúdo.
- `SiteHeaderComponent`: logo e nome da marca em todas as larguras, links das seções no desktop e só o `ThemeToggle`
  no celular. Sem botão-ícone de contato e sem barra inferior.
- `SiteFooterComponent`: razão social, CNPJ, região, e-mail, WhatsApp e link para a política.
- `SeoService`: título, descrição, Open Graph e `<link rel="canonical">` por rota, também no prerender.
- Rotas e `app.routes.server.ts` exatamente como na techspec, com `getPrerenderParams` lendo `SERVICOS`, e
  `withInMemoryScrolling` com âncoras.
</requirements>

## Subtarefas

- [x] 3.1 Criar os modelos e os arquivos de `conteudo/`.
- [x] 3.2 Criar `whatsappUrl` e o `WhatsappFabComponent`.
- [x] 3.3 Criar o `SiteHeaderComponent` e o `SiteFooterComponent` no `App`.
- [x] 3.4 Criar o `SeoService`.
- [x] 3.5 Criar as rotas, as páginas provisórias (`HomePage`, `ServicoPage`, `PoliticaPage`, `NaoEncontradaPage`, cada
  uma só com o H1) e o prerender dos 4 slugs.
- [x] 3.6 Copiar as 9 imagens de `original/` para `site/public/img/` sem alterá-las.
- [x] 3.7 Escrever os testes e o relatório `3_task_relatorio.md`.

## Detalhes de Implementação

Ver techspec.md, seções **Componentes**, **Services** (`SeoService`), **Models/Interfaces** e **Rotas**.

### Backend (se aplicável)

- Não se aplica

### Frontend (se aplicável)

- [x] Criar `conteudo/*.ts` e os modelos
- [x] Criar `core/seo.service.ts` e `shared/whatsapp.ts`
- [x] Criar `layout/site-header/`, `layout/site-footer/` e `layout/whatsapp-fab/`
- [x] Adicionar as rotas e as páginas provisórias
- [x] Estilização com os tokens da 2.0

## Critérios de Sucesso

- O build gera `index.html`, `servicos/<slug>/index.html` (4 páginas) e `politica-de-privacidade/index.html`, cada um
  com `<title>` e canonical próprios no HTML estático.
- No HTML estático de `/`, o link do WhatsApp já contém `https://wa.me/5567992039037`.
- A 390 e 320 px, o nome da marca aparece e o botão fixo não cobre texto na primeira tela.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- Não se aplica

### Frontend

- [x] `whatsapp.spec.ts`: número, codificação do texto e origem
- [x] `servicos.spec.ts`: 4 slugs únicos e `seo` preenchido em todos
- [x] `seo.service.spec.ts`: título, descrição e canonical por rota
- [x] `site-header.component.spec.ts`: nome da marca presente; nenhum link de contato no cabeçalho

### Integração

- [x] `e2e/shell.spec.ts`:
  - com `javaScriptEnabled: false`, o `href` do WhatsApp existe em `/` e em uma página de serviço;
  - a 390 e 320 px, o retângulo do botão fixo não cruza nenhum elemento com texto visível na primeira tela;
  - sem rolagem horizontal nas duas larguras.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `original/index.html:637-673` (serviços), `:935` (WhatsApp); imagens de `original/`
- `site/src/app/conteudo/**`, `site/src/app/core/seo.service.ts`, `site/src/app/shared/whatsapp.ts`
- `site/src/app/layout/**`, `site/src/app/app.routes.ts`, `site/src/app/app.routes.server.ts`, `site/src/app/features/**`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/shell.spec.ts
```
