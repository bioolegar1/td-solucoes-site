# Review: Task 6.0 - Função `/api/contato` com Resend

**Reviewer**: AI Code Reviewer
**Date**: 2026-12-29
**Task file**: 6_task.md
**Task Type**: Backend (função Node/Vercel em TypeScript; não há Java nem Spring Boot)
**Status**: APPROVED WITH OBSERVATIONS (2ª revisão, 2026-12-29). A 1ª revisão pediu mudanças; ela está mais abaixo, como registro.

## 2ª revisão (2026-12-29)

### Veredito

**APPROVED WITH OBSERVATIONS.** M1 e M2 estão corrigidos e cobertos por teste. Os menores m1 a m6 e m10 também
foram corrigidos, e m7, m8 e m9 estão registrados no relatório. Ficam 3 observações menores novas, nenhuma bloqueante.
O envio real (6.4) continua pendente de propósito.

### Verificação executada (em `site/`; a porta 4200 do usuário não foi tocada)

| Comando | Resultado |
|---|---|
| `npx vitest run --config vitest.api.config.ts` | `Test Files 3 passed (3)`, `Tests 49 passed (49)` |
| `npx tsc -p tsconfig.api.json` | `TypeScript: No errors found`, exit 0 |
| `npx ng test --no-watch` | `Test Files 14 passed (14)`, `Tests 62 passed (62)` |
| `npx playwright test` (porta 4300 livre) | `58 passed (16.1s)` |
| `npm run format:check` | `All matched files use Prettier code style!`, exit 0 |

### Sondagem no servidor local

Comando: `PORTA=4378`, sem `RESEND_API_KEY`, com remetente e destino definidos.

| Pedido | Resposta | Log |
|---|---|---|
| válido, `decorridoMs: 10000`, sem chave | `{"erro":"falha_envio"} [502]` | `{"resultado":"sem_configuracao","status":502,...}` (antes: 500 sem log) |
| `decorridoMs: 2999` | `{"ok":true} [200]` | `armadilha` |
| campo antigo `iniciadoEm` | `400`, `campos:["decorridoMs"]` | `dados_invalidos` |
| `application/jsonx` | `{"erro":"tipo"} [415]` | `tipo` |
| `Application/JSON; charset=utf-8` com corpo `null` | `400`, `campos:[]` | `dados_invalidos` |
| `website` com 5.000 caracteres | `{"ok":true} [200]` | `armadilha` |
| corpo de 20 KB | `{"erro":"tamanho"} [413]` | `tamanho` |

### Mutações numa cópia em scratchpad (o código do projeto não foi alterado; a cópia foi apagada)

| Mutação | Resultado |
|---|---|
| sem `config.chave` na checagem (`contato.ts:93`) | 1 failed (`502: sem chave configurado...`) |
| sem o `try` em volta de `deps.cliente` (`contato.ts:98-103`) | 1 failed (`502: se criar o cliente do Resend lançar erro...`) |
| `decorridoMs <= 3000` no lugar de `<` (`contato.ts:89`) | 1 failed (`com exatamente 3 s, envia`) |
| sem o filtro de `path` vazio (`contato.ts:80`) | 1 failed (`400: lista cada campo uma vez só...`) |
| `umaLinha` sem efeito (`enviar-contato.ts:46`) | 1 failed (`quebra de linha em nome, empresa ou telefone...`) |
| `umaLinha` só no nome, sem empresa e telefone (`enviar-contato.ts:55`, `:57`) | 1 failed (mesmo teste) |
| `erroResend: 'cliente'` trocado por outro texto (`contato.ts:102`) | **49 passed**: nenhum teste confere esse valor |

### Estado dos achados da 1ª revisão

| Achado | Estado | Base |
|---|---|---|
| M1 (500 sem chave) | ✅ corrigido | `contato.ts:93`, `:98-103`; sondagem 502 com log; 2 mutações mortas |
| M2 (relógio do visitante) | ✅ corrigido | `contato.schema.ts:49` (`decorridoMs`), `contato.ts:89`; techspec e `7_task.md` atualizadas (diff lido); nenhum `iniciadoEm` sobrou em `site/api`, `site/src`, na techspec, na 7.0 ou no PRD |
| m1 (`Content-Length` declarado) | ✅ teste novo (`contato.spec.ts:221`) | ver a observação n1 |
| m2 (repetidos e `"undefined"`) | ✅ | `contato.ts:78-82`; mutação morta; sondagem `campos:[]` |
| m3 (`jsonx`) | ✅ | `contato.ts:58`; sondagem 415; charset aceito |
| m4 (armadilha longa) | ✅ | `contato.schema.ts:46`; sondagem 200 `armadilha` |
| m5 (linhas forjadas) | ✅ | `enviar-contato.ts:46`, `:54-57`; 2 mutações mortas |
| m6 (`erroResend`) | ✅ | `enviar-contato.ts:75`, `:80`; `contato.ts:44`; ver a observação n2 |
| m7, m8, m9 | ✅ registrados | seção "Correções depois do task-reviewer" do relatório |
| m10 (caixas) | ✅ | `6_task.md`: 6.1, 6.2, 6.3 e 6.5 marcadas; 6.4 aberta |

### Observações novas (🟢 menores, não bloqueiam)

- **n1. O comentário do teste afirma algo falso** (`site/api/contato.spec.ts:223`). O comentário diz que "`Request`
  descarta o cabeçalho Content-Length". No Node local, isso não acontece:
  `new Request('http://x/', { method: 'POST', headers: { 'content-length': '5' }, body: 'abcde' }).headers.get('content-length')`
  devolveu `5`. O teste continua válido, porque o objeto falso prova que o corpo não é lido. Corrija o comentário. Um
  `pedido(..., { 'content-length': '20480' })` comum provavelmente basta, mas teste antes de trocar.
- **n2. Nenhum teste confere `erroResend: 'cliente'`** (`site/api/contato.ts:102`). O teste de `contato.spec.ts:201`
  só verifica `resultado` e `status`, e a mutação desse valor sobreviveu. Inclua `erroResend: 'cliente'` no
  `toMatchObject`.
- **n3. `umaLinha` só troca `\r` e `\n`** (`site/api/_lib/enviar-contato.ts:46`). `U+2028`, `U+2029` e `U+0085`
  passam, e alguns leitores de e-mail podem mostrá-los como quebra de linha. É opcional: `/[\r\n\u0085  ]+/g`.

### Próximos passos

1. Opcional: corrigir n1, n2 e n3 na própria 6.0 ou na 7.0.
2. A 6.4 (envio real) e o limite de repetição da RB2 (m8) continuam dependendo do deploy. Resolva os dois antes de
   publicar.

---

# 1ª revisão (registro)

**Status da 1ª revisão**: CHANGES REQUESTED

## Summary

A implementação segue a ordem de proteções da techspec (403, 415, 413, 400, armadilha, envio). O assunto vem de um mapa
fixo e o corpo é texto puro. O log não carrega dados pessoais, e há teste que prova isso. Erros do SDK caem em
`limite` ou `falha`. O código é limpo e as dependências entram por injeção, o que torna os testes simples e sem rede.

Dois problemas de comportamento foram reproduzidos no servidor local:

1. Sem `RESEND_API_KEY`, a função responde **500 "Erro interno"** em vez do 502 do contrato, e não grava a linha de
   log JSON.
2. A armadilha de 3 s compara o relógio do servidor com o `iniciadoEm` do navegador. Um visitante com o relógio
   adiantado recebe `{ ok: true }` e a mensagem é descartada sem aviso.

Os dois são pequenos de corrigir. Pela regra de status (mais de um problema maior), o veredito é CHANGES REQUESTED.

## Verificação executada (em `site/`)

| Comando | Resultado |
|---|---|
| `npx vitest run --config vitest.api.config.ts` | `Test Files 3 passed (3)`, `Tests 37 passed (37)` |
| `npx tsc -p tsconfig.api.json` | `TypeScript: No errors found`, exit 0 |
| `npx ng test --no-watch` | `Test Files 14 passed (14)`, `Tests 62 passed (62)` |
| `npx playwright test` (porta 4300 livre) | `58 passed (14.1s)` |
| `npm run format:check` | `All matched files use Prettier code style!`, exit 0 |

Os números batem com o relatório.

### Sondagem no servidor local

Comando: `PORTA=4377 ORIGENS_PERMITIDAS=http://127.0.0.1:4377 CONTATO_REMETENTE=... CONTATO_DESTINO=...`, sem
`RESEND_API_KEY`.

| Pedido | Resposta |
|---|---|
| válido, sem chave | `Erro interno [500]`; no stderr: `Error: Missing API key. Pass it to the constructor new Resend("re_123")` em `contato.ts:84` e `enviar-contato.ts:31`; **nenhuma** linha JSON de log |
| válido, `iniciadoEm = agora + 10 min` | `{"ok":true} [200]`, log `{"resultado":"armadilha",...}` |
| `OPTIONS` | `405` (o preflight de outra origem falha, então o CSRF por `fetch` fica barrado) |
| `GET` | `405` |
| `content-type: application/jsonx` | passa do 415 e chega ao 400 |
| corpo `null` | `{"erro":"dados_invalidos","campos":["undefined"]}` |
| `Origin: null` | `403` |

### Mutações feitas numa cópia em scratchpad (o código do projeto não foi alterado)

| Mutação | Resultado |
|---|---|
| sem a checagem de `Content-Type` | 1 failed (`415: corpo que não é JSON`) |
| 429 do handler trocado por 502 | 1 failed (`429: limite do Resend`) |
| sem a checagem `sem_configuracao` | 1 failed (`502: configuração faltando`) |
| sem o atalho do `Content-Length` declarado (`contato.ts:55`) | **37 passed**: nenhum teste cobre esse caminho |
| sem o `new Set` que tira campos repetidos (`contato.ts:69`) | **37 passed**: nenhum teste cobre a remoção de repetidos |

### Teste de injeção no `replyTo` (`z.email()` do zod 4.6.7)

O `z.email()` recusa `a@b.com,c@d.com`, `a@b.com\nBcc: x@y.com`, `"a"@b.com`, `Ana <a@b.com>` e `a@b.com\r\n`. Não
há injeção de destinatário pelo `replyTo`.

### Datas das versões (`npm view <pacote> time`)

| Pacote | Versão | Publicação | Idade em 29/12/2026 | No relatório |
|---|---|---|---|---|
| `resend` | 6.45.0 | 2026-12-14T21:17Z | cerca de 14,6 dias | sim |
| `zod` | 4.6.7 | 2026-10-12 | 78 dias | sim (já estava no lock como transitiva) |
| `postal-mime` | 2.7.6 | 2026-08-07 | mais de 4 meses | sim |
| `standardwebhooks` | 1.1.1 | 2026-08-28 | 4 meses | sim |
| `@stablelib/base64` | 1.0.1 | 2021-05-21 | mais de 5 anos | **não** |
| `fast-sha256` | 1.3.0 | 2020-01-16 | mais de 6 anos | **não** |

Todas as versões passam da regra dos 14 dias. O `resend` passa por pouco mais de meio dia.

## Files Reviewed

| File | Status | Issues |
|------|--------|--------|
| site/api/contato.ts | ⚠️ | 2 maiores, 3 menores |
| site/api/_lib/contato.schema.ts | ⚠️ | 1 menor |
| site/api/_lib/enviar-contato.ts | ⚠️ | 2 menores |
| site/api/contato.spec.ts | ⚠️ | 1 maior (nome do teste), 2 menores (lacunas) |
| site/api/_lib/contato.schema.spec.ts | ✅ | 0 |
| site/api/_lib/enviar-contato.spec.ts | ✅ | 0 |
| site/tsconfig.api.json | ✅ | 0 |
| site/package.json / package-lock.json | ✅ | 0 |
| site/playwright.config.ts | ✅ | 0 |
| site/e2e/esqueleto.spec.ts | ✅ | 0 |
| tasks/prd-redesign-site/6_task_relatorio.md | ⚠️ | 2 menores |

## Issues Found

### 🔴 Critical Issues

Nenhum problema crítico encontrado.

### 🟡 Major Issues

**M1. Sem `RESEND_API_KEY`, a função responde 500 e não grava log** (`site/api/contato.ts:84`, `:96`;
`site/api/_lib/enviar-contato.ts:31`)

`new Resend('')` lança `Missing API key` no construtor (`node_modules/resend/dist/index.mjs:1730-1732`). A fábrica é
chamada em `contato.ts:84`, fora do `try` de `enviarContato`. A checagem de `contato.ts:79` só olha `remetente` e
`destino`. Resultado reproduzido: 500 "Erro interno", sem a linha `{ resultado, status, ... }`. O formulário (7.0) não
recebe o `{ erro: 'falha_envio' }` do contrato.

O teste `contato.spec.ts:179` se chama "configuração faltando (sem chave ou destino)", mas a config do teste nem tem
chave. O nome promete uma cobertura que não existe. O relatório repete essa afirmação na seção "Decisões".

Correção sugerida: incluir a chave na config e tratá-la como as outras variáveis.

```ts
config: () => ({ ..., chave: process.env['RESEND_API_KEY'] ?? '' }),
// ...
if (!config.chave || !config.remetente || !config.destino) {
  return responder(502, 'sem_configuracao', { erro: 'falha_envio' });
}
```

Outra opção: envolver `deps.cliente()` num `try` que devolve 502. Em qualquer caso, faça um teste com a fábrica
lançando erro e faça o revert-check dele.

**M2. A armadilha de 3 s descarta mensagens reais quando o relógio do visitante está adiantado**
(`site/api/contato.ts:75`, `site/api/_lib/contato.schema.ts:47`)

`deps.agora() - dados.iniciadoEm` subtrai o relógio do navegador do relógio do servidor. Se o relógio do visitante
estiver X segundos adiantado, a diferença é o tempo gasto menos X. Um visitante 10 min adiantado foi reproduzido: a
resposta foi `{"ok":true}` e a mensagem foi descartada. O visitante vê "enviado" e a TD perde o contato. A regra vem da
techspec, mas a forma de medir é frágil. Ela também não segura robôs, porque `iniciadoEm: 0` passa sempre.

Correção sugerida, a combinar com a 7.0:

- o formulário manda o tempo decorrido (`decorridoMs`, medido no navegador) em vez da hora absoluta;
- ou o servidor só trata como robô uma diferença entre 0 e 3000 (`0 <= diff && diff < 3000`); diferença negativa,
  vinda de relógio adiantado, segue para o envio.

Registre a decisão na techspec.

### 🟢 Minor Issues

1. **Caminho do `Content-Length` declarado sem teste** (`site/api/contato.ts:55`). A mutação que remove esse caminho
   mantém os 37 testes passando. Isso acontece porque `new Request(...)` não põe `content-length` sozinho. Faça um teste
   com `{ 'content-length': '20000' }` e corpo pequeno.
2. **Remoção de campos repetidos sem teste, e `campos: ["undefined"]` para corpo que não é objeto**
   (`site/api/contato.ts:69`). A mutação sem o `Set` passa nos testes. Com corpo `null` ou `[]`, o `path[0]` é
   `undefined` e a resposta lista `"undefined"`. Filtre os caminhos vazios (`.filter((c) => c !== 'undefined')`, ou
   verifique `i.path.length`) e teste um campo com dois erros.
3. **`startsWith('application/json')` aceita `application/jsonx`** (`site/api/contato.ts:50`). Isso não abre falha,
   porque o `JSON.parse` e o schema seguram depois. Para ficar exato, compare o tipo antes do `;`.
4. **Campo armadilha com mais de 200 caracteres devolve 400 com `website` em `campos`**
   (`site/api/_lib/contato.schema.ts:45`). O código diz que robô recebe resposta igual à de sucesso para não aprender
   o que foi barrado, mas esse caso revela a armadilha. Aceite qualquer string (`z.string()`), ou verifique a armadilha
   antes do schema.
5. **Quebra de linha em `nome`, `empresa` e `telefone` permite forjar linhas no corpo** (`site/api/_lib/enviar-contato.ts:49-52`).
   Exemplo: `nome: "Ana\nE-mail: outro@x.com"` gera uma linha "E-mail:" falsa no e-mail da TD. O `replyTo` continua
   certo, então o efeito é só confusão. Recuse ou troque `\r\n` nesses campos curtos no schema.
6. **O log do 502 não diz qual erro o Resend deu** (`site/api/_lib/enviar-contato.ts:67`, `:69`). `invalid_api_key`,
   `invalid_from_address` e rede viram o mesmo `falha_envio`. O `error.name` não tem dado pessoal e pode entrar no log
   (por exemplo `erroResend: 'invalid_from_address'`). O `error.message` não deve entrar, porque pode repetir endereço.
7. **`RESEND_DEBUG=true` faz o SDK chamar `console.error` com o erro da API**
   (`node_modules/resend/dist/index.mjs:1706`, `:1743-1749`). A mensagem pode repetir endereços. Registre na lista de
   variáveis que ela nunca deve ser ligada.
8. **RB2 ("limita repetição por origem") fica sem proteção no deploy local.** A techspec confia o limite à WAF da
   Vercel (Riscos, "Cota do Resend"). Sem a Vercel, nada limita a repetição, e um script com `Origin` forjado gasta a
   cota de 100 por dia. Isso não bloqueia a 6.0, mas precisa de dono antes de publicar.
9. **Relatório incompleto nas transitivas.** Faltam `@stablelib/base64@1.0.1` e `fast-sha256@1.3.0`, que também
   entraram no lock (as duas são antigas e passam na regra).
10. **Subtarefas da `6_task.md` sem marcação.** As caixas 6.1, 6.2, 6.3 e 6.5 continuam `[ ]`, embora o trabalho esteja
    feito.

## ✅ Positive Highlights

- A ordem das proteções bate com a techspec, e o relatório documenta os desvios conscientes: 403 sem `Origin`, corpo
  do 415 e 502 por configuração faltando.
- A injeção por `criarHandler(deps)` e pela interface `ClienteEmail` permite testar sem rede e sem mexer em `process.env`.
- O assunto sai só de `ROTULO_ASSUNTO`, o corpo é `text`, sem `html`, e há teste que garante a ausência da chave `html`.
- O teste do log usa marcadores únicos e cobre também o 400, onde o e-mail inválido poderia vazar.
- `{ data, error }` mais `try/catch` cobrem as duas formas de falha do SDK. Os nomes de erro de limite foram conferidos
  no tipo do SDK (`index.d.mts:381`, `RESEND_ERROR_CODE_KEY`).
- Contra CSRF: a lista de origens, mais o JSON obrigatório (que força preflight) e o `OPTIONS` com 405, barram envio
  de outro site pelo navegador.
- O `z.email()` recusa vírgula, CRLF, aspas e formato com nome. Não há injeção de destinatário.
- As versões são exatas e passam da regra dos 14 dias. O `@react-email/render` (peer opcional) ficou de fora.
- O E2E da 1.0 foi atualizado de forma honesta: o 403 com JSON prova que a função real rodou.
- A tabela de revert-checks do relatório tem 11 linhas, e as que conferi por mutação batem.

## Standards Compliance

| Standard | Status |
|----------|--------|
| Java 25 | N/A |
| Spring Boot 4.1 | N/A (equivalentes da techspec: DTO validado na borda ✅, erro sem exceção vazando ⚠️ por M1) |
| Angular 22 | N/A (sem mudança no frontend; `ng test` 62 passed) |
| TypeScript | ✅ (`strict`, sem `any`, união discriminada em `ResultadoEnvio`) |
| Testing | ⚠️ (bons testes; M1 com nome enganoso e 2 caminhos sem cobertura comprovados por mutação) |

## Recommendations

1. **M1:** checar `RESEND_API_KEY` junto com remetente e destino, ou proteger `deps.cliente()`. Fazer um teste com
   revert-check e renomear o teste de `contato.spec.ts:179` para o que ele de fato cobre.
2. **M2:** decidir com a 7.0 entre `decorridoMs` e ignorar diferença negativa, registrar na techspec e testar o caso
   do relógio adiantado.
3. Fazer os testes dos menores 1 e 2 (o `Content-Length` declarado e os campos repetidos) e filtrar o `"undefined"`.
4. Opcional: o menor 4 (armadilha longa), o menor 5 (CRLF nos campos curtos) e o menor 6 (`error.name` no log).
5. Atualizar o relatório: as transitivas que faltam, a frase sobre "sem chave" e as caixas da `6_task.md`.
6. Antes de publicar: definir quem limita a repetição (RB2) sem a WAF da Vercel.

## Verdict

**CHANGES REQUESTED.** A base é sólida e segura: origem, tamanho, assunto e log estão certos, e todas as suítes
passam. Restam dois defeitos de comportamento, os dois reproduzidos com `curl`. A falta da chave quebra o contrato de
502 e some do log. A armadilha de tempo pode descartar contatos reais sem aviso. Depois de M1 e M2 corrigidos, com
testes e revert-check, a tarefa pode ser aprovada. O envio real (6.4) continua pendente de propósito, sem conta no
Resend e sem Vercel.
