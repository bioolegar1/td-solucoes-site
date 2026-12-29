# Tarefa 8.0: Páginas de serviço, política de privacidade e 404

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa troca as páginas provisórias da 3.0 pelo conteúdo real:

- **modelo de página de serviço**, usado pelos 4 slugs, com problema, o que a TD faz, como funciona e chamada para
  contato;
- **política de privacidade (LGPD)**;
- **página 404**.

Atende F7 (RF7.1–RF7.3) e RF8.1.

**Tipo:** Frontend

**Tecnologias:** Angular 22

<requirements>
- **`ServicoPage`:**
  - lê o `slug` da rota e busca em `SERVICOS`;
  - slug inexistente mostra a 404;
  - H1, título e descrição próprios via `SeoService`;
  - chamada para o WhatsApp com `whatsappUrl('servico:<slug>')`.
- **Textos de "como funciona" e do problema por serviço:** ainda não existem. A tarefa cria os campos em
  `conteudo/servicos.ts` com rascunho marcado `// REVISAR COM A TD`, sem inventar números, clientes ou prazos.
- **Política de privacidade**, com estes pontos:
  - dados coletados pelo formulário e finalidade;
  - destinatários: Resend, para entrega do e-mail, e Vercel, como hospedagem;
  - Google Analytics só com consentimento;
  - Google Fonts carregado em toda visita, com envio do IP (risco aceito, ver techspec);
  - prazo de guarda;
  - como pedir exclusão;
  - dados do controlador vindos de `conteudo/empresa.ts`.

  O texto final precisa ser revisado pela TD; a tarefa registra isso no relatório.
- **`NaoEncontradaPage`:** link para a página inicial e para o WhatsApp. O `vercel.json` aponta o 404 para essa página
  pré-renderizada; conferir na prévia.
- Todas as páginas com `SectionHeaderComponent` e `CardComponent`, e texto ≥ 14 px.
</requirements>

## Subtarefas

- [x] 8.1 Completar o modelo `Servico` e `conteudo/servicos.ts` com os campos novos.
- [x] 8.2 Criar a `ServicoPage`.
- [x] 8.3 Criar a `PoliticaPage`.
- [x] 8.4 Criar a `NaoEncontradaPage` e ajustar o 404 no `vercel.json`.
- [x] 8.5 Escrever os testes e o relatório `8_task_relatorio.md`, com a lista de textos a revisar pela TD.

## Detalhes de Implementação

Ver techspec.md, **Rotas** (`getPrerenderParams`) e **Services** (`SeoService`); PRD F7 e F8.

### Backend (se aplicável)

- Não se aplica

### Frontend (se aplicável)

- [x] Modificar o model `Servico`
- [x] Criar `features/servico/`, `features/politica/` e `features/nao-encontrada/`
- [x] Ajustar o `vercel.json` (404)

## Critérios de Sucesso

- Os 4 HTML estáticos de serviço têm H1, `<title>`, descrição e canonical diferentes entre si.
- `/servicos/nao-existe` mostra a 404, com status 404 na prévia da Vercel.
- A política cita Resend, Vercel, Google Analytics e Google Fonts.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- Não se aplica

### Frontend

- [x] `servico.page.spec.ts`: slug válido mostra o serviço; slug inválido leva para a 404
- [x] `politica.page.spec.ts`: contém os nomes dos 4 destinatários e os dados de `empresa.ts`

### Integração

- [x] `e2e/paginas.spec.ts`:
  - 4 páginas de serviço com títulos únicos;
  - política alcançada **por clique** no rodapé e no formulário;
  - 404 ao digitar URL inexistente;
  - axe e medidas (14 px, 44 px, sem rolagem horizontal) a 320 e 390 px nos dois temas.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `site/src/app/conteudo/servicos.ts`, `site/src/app/conteudo/empresa.ts`
- `site/src/app/features/servico/**`, `site/src/app/features/politica/**`, `site/src/app/features/nao-encontrada/**`
- `site/vercel.json`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/paginas.spec.ts
```
