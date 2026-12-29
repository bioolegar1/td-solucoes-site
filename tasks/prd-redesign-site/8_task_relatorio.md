# Relatório da Tarefa 8.0: Páginas de serviço, política de privacidade e 404

Data: 29/12/2026. Execução local.

## O que foi feito

| Item | Onde |
|---|---|
| Campo `comoFunciona` no modelo `Servico`, com 3 passos por serviço | `conteudo/tipos.ts`, `conteudo/servicos.ts` |
| `prazoGuardaContatos: PENDENTE` | `conteudo/empresa.ts` |
| `ServicoPage`: rótulo, H1, o problema, o que a TD faz, como funciona e o contato (WhatsApp com `servico:<slug>` e link para o formulário) | `features/servico/servico.page.*` |
| `PoliticaPage` com o texto da LGPD | `features/politica/politica.page.*` |
| `NaoEncontradaPage` com "Voltar para a página inicial" e o WhatsApp | `features/nao-encontrada/nao-encontrada.page.ts` |
| Rota `404` pré-renderizada e `scripts/pos-build.mjs`, que a copia para `404.html` | `app.routes.ts`, `scripts/pos-build.mjs` |
| `npm run build` = `ng build` + `pos-build`, usado pelo Playwright e pelo `vercel.json` | `package.json`, `playwright.config.ts`, `vercel.json` |

O build agora pré-renderiza 7 rotas: início, 4 serviços, política e `/404`. Ele também gera `404.html`, e o servidor
local serve esse arquivo com status 404 para qualquer endereço que não exista.

## Decisões

- **"O problema" sem texto inventado:** cada serviço mostra a dor do site antigo ligada a ele (`conteudo/dores.ts`,
  ligação da 4.0).
- **"Como funciona":** rascunho de 3 passos por serviço, montado a partir dos itens do próprio serviço, sem número,
  cliente nem prazo. Fica marcado `REVISAR COM A TD` em `servicos.ts`.
- **Slug desconhecido** (`/servicos/nao-existe`): a `ServicoPage` mostra a `NaoEncontradaPage`, que define o SEO com
  `noindex`.
- **`paramMap`, e não `snapshot`:** resolve o risco apontado na revisão da 3.0. Se o roteador reaproveitar o
  componente entre dois serviços, o H1 e o SEO acompanham a troca. Há teste e revert-check.
- **404 com o HTML de `/404`:** não houve erro de hidratação em `/servicos/nao-existe` nem em
  `/pagina-que-nao-existe`. O console do Chrome mostrou só o 404 do próprio documento.
- **Política:**
  - **Controlador:** razão social, CNPJ e e-mail, de `empresa.ts`. Hoje estão `PENDENTE`.
  - **Dados coletados e finalidade:** o que o formulário pede e para que serve.
  - **Simulador:** não envia nada.
  - **Destinatários:** Resend, Vercel, WhatsApp (Meta), Google Analytics (só com aceite) e Google Fonts (em toda
    visita, com envio do IP).
  - **Guarda:** sem banco de dados, com o prazo `PENDENTE`.
  - **Navegador:** guarda o tema e a escolha sobre cookies.
  - **Direitos (LGPD, Lei 13.709/2018):** acesso, correção e exclusão, e como pedir.
  - **Data de atualização.**

## Textos a revisar pela TD (antes de publicar)

1. A política de privacidade inteira (`features/politica/politica.page.html`), por alguém responsável pela LGPD na TD.
2. **Prazo de guarda das mensagens** (`EMPRESA.prazoGuardaContatos`, hoje `PENDENTE`).
3. Razão social, CNPJ e e-mail do controlador (`PENDENTE`).
4. Os 3 passos de "como funciona" de cada serviço (`conteudo/servicos.ts`).
5. A ligação de cada dor com uma frente (`conteudo/dores.ts`, da 4.0), que vira "O problema" na página do serviço.

## Testes

```
npx ng test --no-watch    Tests 96 passed
npx playwright test       92 passed
npm run format:check      exit 0
```

**Unidade:**

- `servico.page.spec.ts` (3), com `RouterTestingHarness`:
  - slug válido: H1, problema, itens do original, passos, WhatsApp citando o serviço e `<title>`;
  - slug inexistente: 404 com `noindex`;
  - trocar de serviço sem sair da página atualiza o H1 e o título.
- `politica.page.spec.ts` (4):
  - os 5 destinatários;
  - os dados do controlador vindos de `empresa.ts`;
  - dados coletados, finalidade, guarda (com o prazo de `empresa.ts`) e exclusão;
  - Google Analytics só com aceite.

**E2E `e2e/paginas.spec.ts`:**

- **HTML estático:** os 4 serviços têm H1, `<title>`, descrição e canonical diferentes entre si.
- **Navegação por clique:** a página inicial leva a cada serviço, e a política é alcançada pelo rodapé e pelo
  formulário.
- **404:** `/pagina-que-nao-existe` e `/servicos/nao-existe` respondem 404 com a página não encontrada, e o link
  leva ao início.
- **Medidas:** serviço, política e 404, nos dois temas, a 320 e 390 px, com texto ≥ 14 px, alvos ≥ 44 px, sem
  rolagem lateral e axe sem violação grave.

### Revert-checks

| Mudança desfeita | Sem a mudança |
|---|---|
| serviço preso ao primeiro slug (ignora a troca de `paramMap`) | 1 failed |
| slug inexistente sem a 404 | 1 failed |
| `pos-build` gravando outro nome de arquivo (sem `404.html`) | E2E: 2 failed |
| política sem citar o Google Fonts | 1 failed |
| 404 sem o link para o início | E2E: 2 failed |
| dois serviços com o mesmo título de SEO | E2E: 1 failed |

## Conferência visual

Prints em `evidencias/8/`: serviço, política e 404, nos temas claro e escuro, a 390 px.

## Pendências e observações

- **`vercel.json`:** a suposição de que a Vercel serve o `404.html` da raiz com status 404 em saída estática ainda
  não foi verificada. Conferir no primeiro deploy.
- **Ramo "visível" do `shell.spec`:** com conteúdo, a página de serviço passou a rolar também a 390×844. A medida
  "botão fixo visível sem cruzar texto" agora só roda pelos testes de fim de página, que continuam valendo.
- **Visual:** "MDF-e" quebra no hífen a 390 px. Isso exigiria trocar o hífen do texto original por um hífen que não
  quebra. Ficou como está.

## Correções depois do `task-reviewer` (1ª revisão: mudanças pedidas, `8_task_review.md`)

| Achado | Correção | Revert-check |
|---|---|---|
| **M1.** A política dizia que no navegador ficam "só" o tema e a escolha de cookies, o que fica falso com o GA4 da 9.0 | O texto agora diz que, se o visitante aceitar as métricas, o Google Analytics grava os cookies dele, e como apagá-los. **Conferir de novo na 9.0**, com o aviso de cookies pronto | — |
| **M2.** Política e 404 sem `SectionHeaderComponent` nem `CardComponent` | A política tem um cabeçalho de seção para cada bloco e os destinatários num card. A 404 tem o texto e os botões num card | teste "usa os cabeçalhos de seção e o card" (falhou antes da mudança) |
| **M3.** O teste aceitava qualquer `PENDENTE` da página como prova de cada dado da TD | Cada dado é conferido no lugar dele (frase do controlador, frase do prazo de guarda) | sem o CNPJ no template: 1 failed; sem o prazo de guarda: 1 failed |
| m4. A 404 usava a origem `fab` no link do WhatsApp | Origem nova `nao-encontrada` | — |
| m5. A política deixava entender que o assunto é opcional | Assunto entre os obrigatórios | — |
| m6. A política não dizia que a Vercel recebe o IP | Dito | — |
| m7. Textos novos fora da lista de revisão | Acrescentados abaixo | — |
| m8. Nenhum teste garantia uma dor por serviço | Teste em `servicos.spec.ts` | serviço sem dor: 1 failed |
| m9. O E2E não conferia o `noindex` do `404.html` estático | Conferido no HTML servido | sem `indexar: false`: 2 failed |

**Mais textos a revisar pela TD:**

6. Na página de serviço: "Na prática", "Do primeiro contato ao acompanhamento", "Quer isso na sua operação?" e os
   botões "Falar sobre este serviço" e "Mandar mensagem".
7. Na 404: "O endereço pode ter mudado ou estar digitado errado."

**Registrados para a 9.0 e a 10.0:**

- **m1:** em `/servicos/nao-existe` o Angular descarta o HTML do `404.html` e renderiza de novo dentro da
  `ServicoPage`, porque a estrutura é outra. Não há erro no console, e o usuário vê a mesma página. Em
  `/pagina-que-nao-existe` a hidratação aproveita o HTML.
- **m2:** `/404` e `/404.html` respondem 200, com `noindex`. O sitemap da 9.0 não pode incluir `/404` (já anotado na `9_task.md`).
- **m3:** no `404.html` estático o `og:url` aponta para `/404`. A página não é indexada, então o efeito é pequeno.

Resultado: `ng test` 98 passed, `npx playwright test` 92 passed, `format:check` exit 0.

## 2ª revisão (aprovado com observações)

O1 e o2 foram passados para a `9_task.md`: o sitemap tem 6 URLs, sem `/404`, e revogar o aceite precisa apagar os
cookies do GA (`autoClear`). O o3 (nenhum teste unitário do card da 404) e o o4 (troca de lugar entre razão social e
CNPJ invisível enquanto tudo for `PENDENTE`) ficam registrados. A 10.0 barra `PENDENTE` no build.

## Ajuste pedido pelo usuário (29/12/2026): botão de voltar nas páginas internas

"Quando entra nas subpáginas, não tem botão de voltar de fácil visualização."

- Componente `shared/voltar-link.component.ts`: link com seta, 44 px de altura, no alto da página.
- Página de serviço: "← Voltar para as soluções", que leva a `/#solucoes`.
- Política: "← Voltar para o início". A 404 já tinha "Voltar para a página inicial".
- E2E em `paginas.spec.ts`:
  - no serviço, o link está visível a menos de 200 px do topo, tem 44 px de altura, leva a `/#solucoes` e a seção
    aparece na tela;
  - na política, o link leva a `/`.
- Revert-check: sem o link no serviço, 1 failed.
- Resultado: `ng test` 98 passed, `npx playwright test` 97 passed.
