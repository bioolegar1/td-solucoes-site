# Relatório da Tarefa 6.0: Função `/api/contato` com Resend

Data: 29/12/2026. Execução local. A Vercel continua adiada e ainda não há conta no Resend.

## O que foi feito

| Item | Onde |
|---|---|
| Schema zod com os limites da techspec, `trim` em todo texto, `ASSUNTOS`, `ROTULO_ASSUNTO`, `LIMITES` e o tipo `ContatoRequest` (`z.infer`) | `site/api/_lib/contato.schema.ts` |
| `enviarContato`: texto puro, assunto do mapa fixo, `replyTo` do visitante, `from` e `to` da config, `{ data, error }` traduzido em `ok`, `limite` ou `falha`; fábrica `criarClienteResend` | `site/api/_lib/enviar-contato.ts` |
| Handler `POST` com as proteções na ordem da techspec e dependências injetáveis (`criarHandler`) | `site/api/contato.ts` |
| `allowImportingTsExtensions` na checagem de tipos da API | `site/tsconfig.api.json` |
| Servidor do Playwright com `ORIGENS_PERMITIDAS=http://127.0.0.1:4300` e sem chave do Resend | `site/playwright.config.ts` |

**Versões**, com 14 dias ou mais em 29/12/2026 (lidas com `npm view time`):

| Pacote | Versão | Publicação |
|---|---|---|
| `zod` | 4.6.7 | 12/10/2026 |
| `resend` | 6.45.0 | 14/12/2026 |
| `postal-mime` (dependência do `resend`) | 2.7.6 | 07/08/2026 |
| `standardwebhooks` (dependência do `resend`) | 1.1.1 | 28/08/2026 |

O `@react-email/render` é dependência de par opcional (`peerDependenciesMeta`) e não foi instalado.

**Nomes de erro de limite:** `rate_limit_exceeded`, `daily_quota_exceeded` e `monthly_quota_exceeded`. Foram lidos do
tipo `RESEND_ERROR_CODE_KEY` em `node_modules/resend/dist/index.d.mts:381`.

## Ordem das proteções (`api/contato.ts`)

1. `Origin` ausente ou fora de `ORIGENS_PERMITIDAS`: **403** `{ erro: 'origem' }`.
2. `Content-Type` que não é JSON: **415** `{ erro: 'tipo' }`.
3. `Content-Length` declarado ou corpo lido acima de 10 KB: **413** `{ erro: 'tamanho' }`.
4. JSON malformado ou fora do schema: **400** `{ erro: 'dados_invalidos', campos }`.
5. `website` preenchido ou enviado menos de 3 s depois de abrir: **200** `{ ok: true }`, **sem enviar**.
6. `CONTATO_REMETENTE` ou `CONTATO_DESTINO` faltando: **502** `{ erro: 'falha_envio' }`, sem chamar o Resend.
7. Envio: **200** `{ ok: true }`, **429** `{ erro: 'limite' }` ou **502** `{ erro: 'falha_envio' }`.

**Decisões:**

- **Pedido sem `Origin` recebe 403.** O navegador sempre manda `Origin` num `POST` com `fetch`. Sem ele, o pedido vem
  de script.
- **O corpo `{ erro: 'tipo' }` do 415 é novo.** Ele não estava na tabela da techspec, que só cita o status.
- **Configuração faltando vira 502**, com `resultado: 'sem_configuracao'` no log. Assim um deploy sem as variáveis
  aparece no log, e o visitante recebe o WhatsApp como alternativa.
- **Exceção de rede do SDK vira `falha`.** O SDK devolve `{ data, error }`, mas uma queda de rede ainda pode lançar.

**Log:** uma linha JSON por pedido, `{ resultado, status, duracaoMs, resendId }`, sem nome, e-mail, telefone,
mensagem ou empresa.

## Testes

```
npx vitest run --config vitest.api.config.ts   Test Files 3 passed, Tests 37 passed
npx tsc -p tsconfig.api.json                   sem erro
npx ng test --no-watch                         62 passed (sem mudança no frontend)
npx playwright test                            58 passed
npm run format:check                           exit 0
```

**`contato.schema.spec.ts` (15):**

- envio válido, com `trim`;
- opcionais ausentes e vazios;
- 8 limites estourados;
- valores exatamente no limite;
- texto só com espaços;
- assunto fora das 6 opções;
- campo armadilha e hora de início obrigatórios;
- os rótulos iguais a `original/index.html:867-872`.

**`enviar-contato.spec.ts` (8), com o Resend falso:**

- texto puro, sem chave `html`, e a marcação do visitante chega como texto;
- assunto do mapa fixo;
- `replyTo`, `from` e `to` certos;
- o assunto nunca leva texto do visitante;
- opcional vazio aparece como "não informado";
- os 3 erros de limite viram `limite`;
- outro erro vira `falha`;
- exceção de rede vira `falha`.

**`contato.spec.ts` (14):**

- 200, 403 (origem errada e sem `Origin`), 415, 413, 400 (schema e JSON malformado), 429 e 502 (Resend e configuração);
- armadilha `website` e envio em menos de 3 s;
- com exatamente 3 s, envia;
- log com 3 linhas JSON, sem nenhum dado pessoal (o `console` é capturado).

O Resend falso nunca é chamado nos casos de armadilha, 400, 403, 413, 415 e configuração faltando.

**E2E:** o teste da 1.0 "o site e a função respondem juntos" agora espera 403 `{ erro: 'origem' }`, porque o pedido
dele não tem `Origin`. A resposta da função real prova que o servidor local a executa.

### Conferência manual no servidor local (porta 4333, sem chave do Resend)

```
POST {} com origem certa              400 {"erro":"dados_invalidos","campos":["nome","email","assunto","mensagem","website","iniciadoEm"]}
POST com origem http://mal            403 {"erro":"origem"}
POST text/plain                       415 {"erro":"tipo"}
POST válido, sem configuração         502 {"erro":"falha_envio"}
log: {"resultado":"sem_configuracao","status":502,"duracaoMs":1,"resendId":null}
```

### Revert-checks (`npx vitest run --config vitest.api.config.ts`)

| Mudança desfeita | Sem a mudança |
|---|---|
| checagem de origem | 2 failed |
| armadilha (`website` e 3 s) | 2 failed |
| limite de 3 s com `<=` no lugar de `<` | 1 failed ("com exatamente 3 s, envia") |
| limite de corpo em 100 KB | 1 failed |
| checagem de JSON | 1 failed |
| assunto com texto da mensagem | 2 failed |
| `html` junto do `text` | 1 failed |
| `daily_quota_exceeded` fora da lista de limite | 2 failed |
| dados do visitante no log | 1 failed |
| `nome` sem `trim` | 2 failed |
| `replyTo` com o destino no lugar do visitante | 2 failed |

Ajustes de método:

- O teste do log procurava a palavra "invalido", que também aparece no resultado `dados_invalidos`. Foi trocada por
  um marcador único.
- O primeiro revert-check do log não compilava, então foi refeito.

## Pendências (subtarefa 6.4)

- **Envio real:** pendente. Faltam a conta no Resend, o domínio verificado (o DNS da Hostinger tem `MX` nulo e
  `v=spf1 -all`), as variáveis de ambiente e o e-mail de destino da TD. A Vercel está adiada pelo usuário.
- **Variáveis a configurar na Vercel:** `RESEND_API_KEY`, `CONTATO_DESTINO`, `CONTATO_REMETENTE` e
  `ORIGENS_PERMITIDAS` (por exemplo `https://tdsolucoeslogisticas.com.br,https://www.tdsolucoeslogisticas.com.br`).
- **Riscos para o primeiro deploy (suposições, não verificadas):**
  - os imports com extensão `.ts` (`./_lib/contato.schema.ts`), que o Node 24 local exige, precisam funcionar no
    build de funções da Vercel;
  - os `api/**/*.spec.ts` podem virar funções, e nesse caso precisam ficar de fora do deploy (`.vercelignore`).

## Correções depois do `task-reviewer` (1ª revisão: mudanças pedidas, `6_task_review.md`)

| Achado | Correção | Revert-check |
|---|---|---|
| **M1.** Sem `RESEND_API_KEY`, `new Resend('')` lançava erro no construtor: 500 sem log | A chave entra na checagem de configuração (502, `sem_configuracao`, sem criar o cliente). A criação do cliente fica em `try` e, se lançar, dá 502 com log | sem checar a chave: 1 failed; sem o `try`: 1 failed |
| **M2.** A armadilha de 3 s comparava o relógio do navegador com o do servidor: com o relógio do visitante adiantado, a mensagem real era descartada | **Decisão:** o campo `iniciadoEm` virou `decorridoMs`, a duração medida no navegador. A techspec e a 7.0 foram atualizadas | voltar a usar o relógio do servidor: 2 failed |
| m1. O atalho do `Content-Length` não tinha teste | Teste com o cabeçalho presente: 413 sem ler o corpo | 1 failed |
| m2. Campo repetido no 400, e `null` gerava `campos: ["undefined"]` | Lista sem repetição, e erro da raiz não vira campo | 1 failed |
| m3. `startsWith` aceitava `application/jsonx` | Compara só o tipo de mídia, antes do `;` (`charset` aceito) | 1 failed |
| m4. `website` comprido dava 400 e revelava a armadilha | `website` sem limite próprio (o corpo já tem 10 KB) | 1 failed |
| m5. Quebra de linha em nome, empresa ou telefone forjava linhas no corpo | Esses campos viram uma linha só | 1 failed |
| m6. O log do 502 não dizia o erro do Resend | Campo `erroResend` com o nome do erro (`invalid_api_key`, `excecao`, `cliente`), sem dado pessoal | 1 failed |
| m9. Duas dependências transitivas omitidas no relatório | `@stablelib/base64@1.0.1` (21/05/2021) e `fast-sha256@1.3.0` (16/01/2020), ambas com 14 dias ou mais | — |
| m10. Caixas sem marcar | 6.1, 6.2, 6.3 e 6.5 marcadas; 6.4 continua pendente | — |

Registrados, sem mudança de código:

- **m7:** a variável `RESEND_DEBUG` **nunca** deve ser ligada na Vercel. Com ela, o SDK faz `console.error` do erro
  da API, e esse erro pode repetir endereços de e-mail.
- **m8:** o limite de repetição (RB2) depende da regra da WAF da Vercel, que é da tarefa 9.0. Sem Vercel, nada limita
  um script que forje o `Origin` e gaste a cota. Esse é um risco para quando o deploy existir.

Resultado: `vitest` da API com 49 passed, `tsc` limpo, `ng test` 62 passed, `npx playwright test` 58 passed e
`format:check` exit 0.

## 2ª revisão (aprovado com observações) e ajustes finais

| Achado | Correção | Revert-check |
|---|---|---|
| n1. Comentário errado sobre `Request` e `Content-Length` | Corrigido: o teste usa um objeto para provar que o corpo não é lido | — |
| n2. O valor `erroResend: 'cliente'` não era conferido | O teste confere | trocar o valor: 1 failed |
| n3. `umaLinha` não tratava U+0085, U+2028 nem U+2029 | Tratados. A regex é montada com `String.fromCharCode`, para não haver separador cru no código-fonte | sem os separadores: 1 failed |

Resultado final: `vitest` da API 49 passed, `tsc` limpo e `format:check` exit 0.
