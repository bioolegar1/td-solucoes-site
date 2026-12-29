# Tarefa 7.0: Formulário de contato ligado à função

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa cria a seção de contato da página inicial: formulário tipado, validação na tela, envio para
`/api/contato` e quatro estados de resultado (enviado, inválido, limite e erro). Nos estados de falha, o WhatsApp
aparece como alternativa. Atende RF2.4, RF2.5 e RF8.2.

**Tipo:** Frontend

**Tecnologias:** Angular 22 (Reactive Forms tipados, signals, HttpClient)

<requirements>
- Campos e obrigatórios de `original/index.html:844-878`, com as opções de assunto mapeadas para o enum `Assunto`.
- Validações iguais ao schema da 6.0. O tipo vem de `api/_lib/contato.schema.ts`, sem copiar as regras à mão.
- Erro mostrado junto do campo, ligado por `aria-describedby` e anunciado ao enviar. Com vários erros, o foco vai para o
  primeiro campo com erro.
- Campo armadilha `website` escondido de pessoas e de leitores de tela (`tabindex="-1"`, `aria-hidden`,
  `autocomplete="off"`). A hora em que a seção aparece é guardada no navegador, e o envio manda `decorridoMs` (tempo decorrido em ms), como no schema da 6.0.
- `ContatoService` como na techspec. O botão fica bloqueado e mostra "Enviando…" durante o envio.
- Mensagem de resultado em `role="status"` / `aria-live="polite"`. Em `limite` e `erro`, link do WhatsApp com
  `whatsappUrl('contato')`.
- Link "Política de privacidade" ao lado do botão de envio (RF8.2).
- `provideHttpClient(withFetch())` no `app.config.ts`.
- Campos com altura ≥ 44 px e texto ≥ 16 px (evita o zoom automático do iOS).
</requirements>

## Subtarefas

- [x] 7.1 Criar o `ContatoService` e os testes.
- [x] 7.2 Criar o `ContatoComponent` (formulário, estados e acessibilidade) e encaixá-lo na `HomePage`.
- [x] 7.3 Escrever o E2E com `page.route('**/api/contato')` falso e o relatório `7_task_relatorio.md`.

## Detalhes de Implementação

Ver techspec.md, seções **Services** (`ContatoService`), **Models/Interfaces** e **API REST**. Usar `CardComponent` e
tokens. Aplicar a checklist da `ui-ux-pro-max` (formulário: rótulos, erros, foco).

### Backend (se aplicável)

- Não se aplica (a função é da 6.0)

### Frontend (se aplicável)

- [x] Criar o `ContatoService`
- [x] Criar `features/home/contato/`
- [x] Estilização nos dois temas

## Critérios de Sucesso

- Os 4 estados aparecem corretamente com a API falsa respondendo 200, 400, 429 e 500.
- Clique duplo no botão gera **uma** requisição.
- Navegação e envio só pelo teclado; axe sem `serious` nem `critical`.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- Não se aplica

### Frontend

- [x] `contato.service.spec.ts` (com `HttpTestingController`): 200 dá `enviado`, 400 dá `invalido`, 429 dá `limite`
  e 500 dá `erro`
- [x] `contato.component.spec.ts`:
  - obrigatórios bloqueiam o envio;
  - foco no primeiro erro;
  - botão bloqueado durante o envio;
  - link do WhatsApp nos estados de falha.

### Integração

- [x] `e2e/contato.spec.ts`:
  - 4 estados com rota falsa;
  - clique duplo com 1 requisição;
  - link da política presente;
  - alvos ≥ 44 px a 320 px;
  - nos dois temas.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `original/index.html:838-884`
- `site/api/_lib/contato.schema.ts` (tipo compartilhado)
- `site/src/app/core/contato.service.ts`, `site/src/app/features/home/contato/**`, `site/src/app/app.config.ts`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/contato.spec.ts
```
