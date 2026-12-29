# Relatório da Tarefa 7.0: Formulário de contato ligado à função

Data: 29/12/2026. Execução local. Os testes usam uma API falsa; nenhum chama o Resend.

## O que foi feito

| Item | Onde |
|---|---|
| Regras sem dependência (assuntos, rótulos, limites, `TEMPO_MINIMO_MS`), usadas pela função e pelo formulário | `site/api/_lib/contato.regras.ts` (o schema reexporta) |
| `ContatoService`: `POST /api/contato` traduzido em `enviado`, `invalido`, `limite` ou `erro` | `site/src/app/core/contato.service.ts` |
| `ContatoComponent`: formulário tipado, validação, estados e acessibilidade | `site/src/app/features/home/contato/` |
| Seção `#contato` da página inicial (numerada `05`) | `features/home/home.page.ts` |
| `provideHttpClient(withFetch())` | `site/src/app/app.config.ts` |
| `allowImportingTsExtensions` e `rewriteRelativeImportExtensions` | `site/tsconfig.json` |
| Tokens `--cor-erro` nos dois temas e botão `.botao--principal` | `site/src/styles/_temas.scss`, `_botoes.scss` |

**Campos de `original/index.html:844-878`:**

- **Obrigatórios:** nome, e-mail e mensagem.
- **Opcionais:** empresa e telefone.
- **Assunto:** 6 opções, e a primeira, "Quero um diagnóstico da operação", vem marcada.
- **Textos:** rótulos e placeholders do original.
- **Seção:** "Vamos conversar" e "Pronto pra melhorar sua operação?" (`:828-830`).

## Decisões

- **Regras num arquivo sem zod.** O formulário importa os valores de `contato.regras.ts` e o tipo `ContatoRequest`
  do schema, só como `import type`. O zod não vai para o navegador: o `grep` por "zod" e "ZodError" em
  `dist/td-site/browser/*.js` não acha nada.
- **Import com `.ts` no Angular.** O schema importa `./contato.regras.ts`, como o Node exige. O Angular só aceitou
  esse import com `allowImportingTsExtensions` mais `rewriteRelativeImportExtensions`. Com `noEmit`, deu `TS5096`,
  porque o Angular emite JavaScript.
- **Validação sobre o texto aparado**, como o `trim` do schema: "   " conta como vazio.
- **"(obrigatório)" visível no rótulo**, não só para leitor de tela.
- **Erro junto do campo**, ligado por `aria-describedby` e com `aria-invalid`. Com erro, o foco vai para o primeiro
  campo inválido, na ordem da tela, e o leitor de tela lê o rótulo e o erro.
- **Duração do preenchimento:** o momento em que a seção aparece vem de um `IntersectionObserver` (ou do carregamento,
  sem ele). O envio manda `decorridoMs`.
- **Prazo de resposta:** a linha "Resposta em até…" só aparece quando `EMPRESA.prazoResposta` deixar de ser
  `PENDENTE` (RF5.5, um prazo só no site). O "1 dia útil" do original não é usado.
- **"Atendimento remoto ou híbrido"** não entra aqui, porque já está no topo (RF1.2).
- **Mensagens de resultado:**
  - enviado: "Mensagem enviada! A equipe da TD vai responder pelo e-mail que você informou." (sem prometer prazo);
  - inválido: "Confira os campos destacados.";
  - limite: "Muitos envios agora." com o link do WhatsApp;
  - erro: "Não deu para enviar agora." com o link do WhatsApp.
- **A nota "use o botão verde flutuante" do original saiu.** O botão fixo fica escondido na primeira tela; nas falhas,
  o link do WhatsApp aparece no próprio resultado.
- **Cor de erro:** o vermelho do formulário antigo (`:373`). No escuro, `#ffb3ab`, o do original, com 9,94:1. No
  claro, `#a8322a`, tom mais escuro do `#e0564a` do original, que dava só 3,75:1. O `#a8322a` dá 6,66:1 no branco e
  5,85:1 no fundo. Os pares entraram no E2E de contraste.
- **Medida de alvo ignora `aria-hidden`.** O campo armadilha fica fora da tela, fora do teclado e dentro de
  `aria-hidden`; não é alvo de ninguém.

## Altura

| Largura | Contato | Página inteira |
|---|---|---|
| 390×844 | 1.060 px | **5.882 px no navegador** (5.895 px no E2E; meta O1: 5.908) |
| 320×844 | 1.086 px | 6.480 px (a meta O1 é medida a 390) |

**Risco:** sobram só 13 a 26 px até a meta O1. A 8.0 e a 9.0 não devem acrescentar nada ao fluxo da página inicial
sem tirar outra coisa.

## Testes

```
npx ng test --no-watch                         Tests 82 passed
npx vitest run --config vitest.api.config.ts   Tests 49 passed
npx tsc -p tsconfig.api.json                   sem erro
npx playwright test                            68 passed
npm run format:check                           exit 0
```

**`contato.service.spec.ts` (9):** 200 vira `enviado`, 400 `invalido`, 429 `limite`, e 403, 413, 415, 500, 502 e
falha de rede viram `erro`.

**`contato.component.spec.ts` (11):**

- campos e rótulos do original, com "(obrigatório)";
- obrigatórios vazios bloqueiam o envio e levam o foco ao nome, com o erro ligado por `aria-describedby`;
- e-mail errado leva o foco ao e-mail;
- texto só com espaços conta como vazio;
- durante o envio, o botão fica bloqueado com "Enviando…", e o corpo vai aparado;
- envio repetido gera uma requisição só;
- 429 e 502 mostram o link do WhatsApp;
- o sucesso não mostra o link e limpa o formulário;
- link da política junto do envio;
- campo armadilha com `tabindex=-1`, `autocomplete=off` e dentro de `aria-hidden`.

**`e2e/contato.spec.ts` (10):**

- os 4 estados com a API falsa (200, 400, 429 e 500), o WhatsApp nas falhas e o corpo enviado;
- clique duplo com 1 requisição;
- preenchimento e envio só pelo teclado;
- envio vazio leva o foco ao nome e anuncia o erro;
- a política alcançada por clique;
- nos dois temas, a 320 px: campos com 44 px e 16 px, alvos ≥ 44 px, texto ≥ 14 px e axe sem violação grave, com os
  erros na tela.

### Revert-checks

| Mudança desfeita | Sem a mudança |
|---|---|
| trava de envio duplo (`if (this.enviando()) return`) | E2E do clique duplo: 1 failed |
| foco no primeiro erro | 3 failed |
| `aria-describedby` do nome | E2E: 1 failed |
| link do WhatsApp no estado `limite` | 1 failed |
| obrigatório sem `trim` | 1 failed |
| link da política | 1 failed |
| campo com 14 px | E2E: 2 failed |
| `tabindex=-1` da armadilha | 1 failed |
| 429 traduzido como `limite` | 1 failed |

Os testes de componente passaram já na primeira execução, então a prova de que cada um mede algo são os
revert-checks acima. Dois deles foram refeitos: o primeiro do WhatsApp não compilava, e o da política não achou o
trecho porque o Prettier tinha reformatado o arquivo.

## Conferência visual

Prints em `evidencias/7/`: o formulário com os erros na tela, nos temas claro e escuro, a 390 e 320 px.

## Pendências

- **Envio real** (6.4): depende da conta no Resend e do deploy.
- **Margem da meta O1:** ver "Risco" acima.

## Correções depois do `task-reviewer` (1ª revisão: mudanças pedidas, `7_task_review.md`)

| Achado | Correção | Revert-check |
|---|---|---|
| **M1.** A tela aceitava `ana@empresa` e `a@b.c`, e a função recusava. O usuário via "Confira os campos destacados" sem campo destacado e sem o WhatsApp | `FORMATO_EMAIL` em `contato.regras.ts`, cópia da regra do `z.email()` (`zod/v4/core`, `regexes.email`), usada pela tela e pelo schema (`z.email({ pattern })`). Um teste da API compara a regra com a do zod. O 400 da função com a tela válida ganhou mensagem própria e o link do WhatsApp; o erro de preenchimento local virou o estado `incompleto` | regra frouxa na tela: 2 failed; regra diferente da do zod: 2 failed; mensagem antiga no 400: 1 failed |
| **M2.** Nenhum teste conferia o valor de `decorridoMs` | Teste com o relógio controlado: apareceu em 1.000 ms, enviou em 5.500 ms, então `decorridoMs` é 4.500 | sem marcar o início: 1 failed |
| m1. Sequência frágil no sucesso (set, reset, valueChanges, set) | `reset(undefined, { emitEvent: false })` e um único `set` no fim | — |
| m2. `{ value } as AbstractControl` | Saiu: a regra de e-mail é a regex compartilhada | — |
| m3. `disabled` tirava o foco do botão | `aria-disabled`, com a trava de envio duplo no código | sem `aria-disabled`: 1 failed |
| m4. Sem `aria-required` | Nos 3 obrigatórios | 1 failed |
| m6. `allowImportingTsExtensions` repetido no `tsconfig.api.json` | Removido (vem do `tsconfig.json`); o `tsc` da API continua limpo | — |
| m7. Nova aba sem teste | Teste de `target=_blank`, `rel=noopener` e "(abre em nova aba)" | — |
| m8. Axe só com os erros de validação na tela | E2E novo com os resultados 429 e 500 na tela: alvos de 44 px e axe | — |

**Isolamento dos testes:** um teste que falhava derrubava os 6 seguintes. Quando o `http.verify()` lançava no
`afterEach`, o `TestBed` não era reiniciado. Agora o `afterEach` reinicia o `TestBed` num `finally`, e no
revert-check só o teste afetado falha.

**Fica registrado:**

- **m5.** Depois de rolar, o botão fixo do WhatsApp pode ficar por cima da seta do campo Assunto. O campo continua
  tocável; é o mesmo comportamento de qualquer botão fixo depois da primeira tela.
- **m6.** O efeito de `rewriteRelativeImportExtensions` no build de funções da Vercel é **suposição**, a conferir no
  primeiro deploy (6.4).
- **Meta O1.** A página inicial fica **congelada em altura** até a 10.0: com 5.895 px no E2E, sobram 13 px.

Resultado: `ng test` 89 passed, `vitest` da API 56 passed, `tsc` limpo, `npx playwright test` 70 passed e
`format:check` exit 0.

## 2ª revisão (aprovado com observações) e ajustes finais

| Achado | Correção | Revert-check |
|---|---|---|
| **M2 residual.** O teste de `decorridoMs` passava pelo ramo sem `IntersectionObserver` (o jsdom não tem). O ramo que o navegador usa ficava sem teste | E2E no Chrome: rola até `#contato`, espera 3,2 s, envia e confere `decorridoMs` entre 3.000 e 60.000 ms | sem marcar o início no ramo do observador: 1 failed |
| n1. O 400 dizia "Confira o e-mail informado", mas pode vir de qualquer campo | "Confira o que foi preenchido ou fale com a gente pelo WhatsApp" | — |
| n2. Axe dos resultados só no tema padrão e sem o 400 | Os dois temas, com os resultados 400, 429 e 500 | — |

O `it.each` de `contato.regras.spec.ts` que roda o schema ficou circular, porque o schema usa a mesma regex. A proteção
contra divergência com o zod é a comparação de `source` e `flags` no mesmo arquivo.
