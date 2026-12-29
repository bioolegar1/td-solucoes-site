# Relatório da Tarefa 5.0: Simulador com teste de caracterização

Data: 29/12/2026. Execução local.

## O que foi feito

| Item | Onde |
|---|---|
| `calcularSimulacao`, `brl`, `numero` e `mensagemWhatsapp` (funções puras), `ENTRADA_PADRAO` e `ROTULO_ORGANIZACAO` | `site/src/app/features/home/simulador/simulacao.ts` |
| `SimuladorComponent`: entrada em `signal`, resultado e link do WhatsApp em `computed()` | `simulador.component.*` |
| Simulador na seção `#simulador` da página inicial, numerado `02` (as seções seguintes viram `03` e `04`) | `features/home/home.page.ts` |
| Botões `.botao` passaram do topo para um arquivo global, que o simulador também usa | `site/src/styles/_botoes.scss` |

**Fidelidade ao original:**

- **Conta:** tabela `cfg`, `bump`, faixa, horas e erros, linha a linha de `original/index.html:995-1019`.
- **Controles:** limites, passos e valores iniciais de `:702-715`.
- **Textos:** os da seção (`:693-699`, `:727-745`) e a mensagem do WhatsApp (`:1020-1025`).
- **Link:** `whatsappUrl('simulador', texto)`, da 3.0.

## Teste de caracterização

Os valores esperados não saíram da função nova. Saíram de uma **cópia literal** da conta do original, rodada à parte:
`evidencias/5/caracterizacao.mjs`. A saída completa, em JSON, está em `evidencias/5/saida.txt`; o resumo vai abaixo.

```
[12,180,80000,15,"media"]    ecoMin 4097.2    ecoMax 7416     horas 29   "R$ 4.097 – R$ 7.416"
[1,10,5000,2,"media"]        ecoMin 250.43125 ecoMax 450.958… horas 3
[120,3000,600000,80,"media"] ecoMin 39450     ecoMax 75000    horas 239
[12,180,80000,15,"baixa"]    ecoMin 5697.2    ecoMax 11416    horas 35   erros 45  30% → 92%
[12,180,80000,15,"boa"]      ecoMin 2497.2    ecoMax 5016     horas 22   erros 25  75% → 96%
[1,10,5000,2,"baixa"]        ecoMin 350.43125 ecoMax 700.958… horas 4
[120,3000,600000,80,"boa"]   ecoMin 27450     ecoMax 57000    horas 194
[12,1200,80000,15,"media"]   "R$ 4.342 – R$ 7.960"   (mensagem do WhatsApp)
```

**Divergências do site antigo, corrigidas (RF6.3):** o HTML fixo do original mostrava "R$ 4.000 – R$ 7.200" e
"24h". A conta do próprio original dá "R$ 4.097 – R$ 7.416" e "29h". O novo mostra o calculado, também no HTML
pré-renderizado.

**Correção minha antes de rodar:** os valores da mensagem com 1.200 viagens foram escritos de cabeça no primeiro
rascunho do teste (R$ 4.251 e R$ 7.760). Ao conferir com o script, saíram R$ 4.342 e R$ 7.960, e o teste ficou com os
valores do script.

## Decisões

- **Valor anunciado** (`aria-valuetext`): "12 veículos", "180 viagens por mês", "R$ 80.000" e "15 horas por semana".
  O número na tela fica com `aria-hidden`, para o leitor de tela não ler duas vezes.
- **Área de toque:** cada `input[type=range]` tem 44 px de altura. O trilho visível é o nativo, colorido com
  `accent-color` no tom de destaque de texto do tema.
- **Organização:** os botões Baixa, Média e Boa têm 44 px, `aria-pressed`, e ficam num `role="group"` ligado ao rótulo
  "Organização atual".
- **Sem `aria-live` no resultado:** o leitor de tela já anuncia o valor do controle pelo `aria-valuetext`. Anunciar também o resultado a cada passo da faixa ficava verboso. O resultado continua legível na sequência da página.
- **Nível de organização em texto** ("Organização hoje: 55%", "Organização com a TD: 94%"), em vez das barras
  "Hoje" e "Com a TD" do original (`:730-733`). Os mesmos números ficam legíveis, sem depender de cor.
- **`.botao` global:** além de sair do topo para `_botoes.scss`, ganhou `line-height: 1.3` e `text-align: center`,
  que também valem para os botões do topo. Sem isso, o botão do simulador quebrado em 2 linhas ficava desalinhado.
- **Valor ao lado do rótulo em uma linha só** (`white-space: nowrap`): a 320 px, "R$ 80.000" quebrava em duas linhas
  (achado no print).

## Altura

| Largura | Simulador | Página inteira |
|---|---|---|
| 390×844 | 1.264 px | 4.844 px (meta O1: 5.908) |
| 320×844 | 1.389 px | 5.394 px |

Sobram 1.064 px, a 390 px, para o contato (7.0). O teste de altura da 4.0, que só olhava o conteúdo dela (≤ 3.000 px),
passou a medir a página inteira contra a meta O1.

## Testes

```
npx ng test --no-watch    Tests 54 passed
npx playwright test       58 passed
npm run format:check      exit 0
```

**Unidade:**

- `simulacao.spec.ts` (10):
  - entrada padrão;
  - valor anual igual ao mensal vezes 12;
  - 4 combinações de mínimos e máximos;
  - as 3 organizações;
  - texto do WhatsApp.
- `simulador.component.spec.ts` (6):
  - valor inicial calculado;
  - limites, passos e valores iniciais;
  - rótulo e `aria-valuetext`;
  - mudar um controle atualiza o resultado e o link;
  - `aria-pressed` e cálculo da organização;
  - nota junto do resultado.

**E2E `e2e/simulador.spec.ts`:**

- a seta do teclado muda o controle e o resultado;
- Enter no botão de organização;
- o link do WhatsApp com o resumo já está no HTML pré-renderizado;
- nos dois temas, a 320 e 390 px: alvos de 44 px, texto de 14 px e axe sem violação grave;
- o botão tem no máximo 2 linhas a 320 px;
- os 4 controles têm 44 px de altura.

### Revert-checks

| Teste | Mudança desfeita | Sem a mudança |
|---|---|---|
| caracterização | `bump * 0.45` trocado por `bump * 0.5` | 9 failed |
| valor inicial calculado | economia como texto fixo "R$ 4.000 – R$ 7.200" | 3 failed |
| valor anunciado | `aria-valuetext` removido | 1 failed |
| organização pelo teclado | `aria-pressed` removido | 1 failed |
| link atualiza | mensagem presa à entrada padrão | 2 failed |
| área de toque | `height: 44px` da faixa removido | 1 failed |
| 2 linhas a 320 px | `letter-spacing: 0.4em` no botão | 1 failed |
| axe | `for` do rótulo removido | 2 failed |

## Correções depois do `task-reviewer` (aprovado com observações, `5_task_review.md`)

O revisor recortou o bloco do simulador de `original/index.html` e comparou com o código novo em 438 casos, sem
nenhuma diferença.

| Achado | Correção |
|---|---|
| m1: o relatório citava uma "saída" que o script não gerava (o caso de 1.200 viagens não estava nele) | O caso entrou no script, e a saída foi salva em `evidencias/5/saida.txt` |
| m2: os extremos só testavam tudo no mínimo ou tudo no máximo | 8 casos novos, com cada controle no extremo e os outros no padrão, com valores do script. Revert-check: `Math.min(e.frota, 100)` dá 3 failed |
| m3: o comentário do spec apontava para o lugar errado | Aponta para `evidencias/5/` |
| m4: `aria-live` verboso | Removido (decisão acima) |
| m5: "Com a TD" sem contexto | "Organização hoje" e "Organização com a TD" |
| m6: mudança no `.botao` não descrita | Descrita acima |
| m7: o E2E só conferia o `href` | Também confere "R$ 4.097 – R$ 7.416" e "29h" no HTML estático. Com o texto fixo antigo: 1 failed |
| m8: caixas sem marcar | Marcadas |

Resultado: `ng test` 62 passed, `npx playwright test` 58 passed, `format:check` exit 0.

## Conferência visual

Prints em `evidencias/5/`: o simulador nos temas claro e escuro, a 390 e 320 px.
