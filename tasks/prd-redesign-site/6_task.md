# Tarefa 6.0: Função `/api/contato` com Resend

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa troca o stub da 1.0 pela função real. A função:

- valida o formulário com zod;
- recusa origem estranha, corpo grande e bot;
- envia o e-mail pelo Resend com a chave guardada só no servidor;
- responde com os códigos definidos na techspec.

É o único código de servidor do projeto. Atende RB1–RB5.

**Tipo:** Backend (função Vercel, TypeScript; não há Java nem Spring Boot)

**Tecnologias:** Node 24, Vercel Functions, `resend` (SDK Node), `zod` 4, Vitest

<requirements>
- `api/_lib/contato.schema.ts`: schema zod com os limites da techspec (seção **DTOs**), com `trim` em todas as
  strings. O tipo `ContatoRequest` é exportado com `z.infer` e usado também pelo frontend (7.0).
- `api/contato.ts`, `POST(request: Request)`, nesta ordem:
  1. origem fora de `ORIGENS_PERMITIDAS`: 403;
  2. não é JSON: 415;
  3. corpo maior que 10 KB: 413;
  4. schema inválido: 400 com `campos`;
  5. `website` preenchido ou `Date.now() - iniciadoEm < 3000`: 200 `{ok:true}` **sem** enviar;
  6. `enviarContato`.
- `api/_lib/enviar-contato.ts`:
  - e-mail em **texto puro**;
  - assunto com rótulo vindo de um mapa fixo;
  - `replyTo` igual ao e-mail do visitante;
  - `from` de `CONTATO_REMETENTE`, `to` de `CONTATO_DESTINO`.
  - Trata `{ data, error }` do SDK: erro de limite vira `'limite'` (resposta 429), outro erro vira `'falha'` (resposta
    502).
- O cliente Resend é criado por uma fábrica injetável, para os testes trocarem por um falso sem rede.
- Log: uma linha JSON `{ resultado, status, duracaoMs, resendId }`. **Proibido** logar nome, e-mail, telefone ou
  mensagem.
- `RESEND_API_KEY` só em variável de ambiente da Vercel. O teste da 10.0 procura `re_` no build do navegador.
- Versões exatas de `resend` e `zod` com mais de duas semanas de publicadas.
</requirements>

## Subtarefas

- [x] 6.1 Escrever o schema e os testes do schema.
- [x] 6.2 Escrever `enviarContato` com a fábrica do cliente e os testes com o Resend falso.
- [x] 6.3 Escrever o handler com as proteções e os testes de cada código de resposta.
- [ ] 6.4 Configurar as variáveis de ambiente na Vercel (prévia) e fazer um envio real pelo `vercel dev` ou pela
  prévia, para um e-mail de teste do usuário. Isso depende da conta Resend; se ela ainda não existir, registrar como
  pendente no relatório.
- [x] 6.5 Escrever o relatório `6_task_relatorio.md`.

## Detalhes de Implementação

Ver techspec.md, seções **Controllers**, **Services**, **DTOs**, **API REST** e **Riscos Conhecidos** (cota e DNS).

### Backend (se aplicável)

- [ ] Criar/Modificar o handler (`api/contato.ts`), no lugar do Controller
- [ ] Criar o service (`api/_lib/enviar-contato.ts`)
- [ ] Criar o DTO (schema zod em `api/_lib/contato.schema.ts`)
- Entity, Repository e Migration: não se aplicam (sem banco)

### Frontend (se aplicável)

- Não se aplica

## Critérios de Sucesso

- Cada código da tabela de endpoints da techspec é coberto por teste: 200, 400, 403, 413, 415, 429 e 502.
- O Resend falso nunca é chamado nos casos de armadilha, 400, 403, 413 e 415.
- O assunto nunca contém texto enviado pelo visitante.
- Envio real feito (ou pendente registrado) com o "responder para" igual ao e-mail do visitante.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- [ ] `contato.schema.spec.ts`: limites, enum e strings só com espaço
- [ ] `enviar-contato.spec.ts`: sucesso, limite, falha, corpo em texto puro e assunto pelo mapa fixo
- [ ] `contato.spec.ts`: todos os códigos; o log não contém e-mail nem mensagem (capturar `console`)

### Frontend

- Não se aplica

### Integração

- [ ] Envio real registrado no relatório (data, `resendId`, print da caixa recebida)

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `site/api/contato.ts`, `site/api/_lib/contato.schema.ts`, `site/api/_lib/enviar-contato.ts`, mais os `*.spec.ts`
- `site/vitest.api.config.ts`, `site/package.json`

## Comandos de Validação

### Backend

```bash
cd site && npx vitest run --config vitest.api.config.ts
cd site && npx prettier --check api
```
