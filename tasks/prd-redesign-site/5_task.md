# Tarefa 5.0: Simulador com teste de caracterização

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa leva o simulador atual para o site novo **sem mudar a conta**. Primeiro a fórmula de
`original/index.html:995-1019` vira uma função pura, protegida por um teste que compara com o site atual. Depois vem a
interface: 5 controles, 4 resultados e o botão do WhatsApp com o resumo, tudo acessível e com alvos de 44 px.
Atende F6 (RF6.1–RF6.6).

**Tipo:** Frontend

**Tecnologias:** Angular 22, SCSS

<requirements>
- `calcularSimulacao(e: EntradaSimulacao): ResultadoSimulacao` em `features/home/simulador/simulacao.ts`, com a mesma
  conta de `original/index.html:995-1019` (tabela `cfg` e cálculo de `bump`, faixa, horas, erros e níveis).
- Os mesmos limites e passos dos controles de `original/index.html:702-723`.
- Valor inicial calculado pela função (RF6.3), nunca texto fixo.
- O texto do WhatsApp é o mesmo de `original/index.html:1020-1025`; a URL vem de `whatsappUrl('simulador', texto)`
  da 3.0.
- Controles:
  - `input[type=range]` com `<label>` visível;
  - área de toque ≥ 44 px de altura (o trilho visual pode ser fino);
  - valor anunciado (`aria-valuetext` com unidade, por exemplo "R$ 80.000");
  - botões Baixa, Média e Boa com `aria-pressed` e altura ≥ 44 px.
- O botão do WhatsApp quebra em no máximo 2 linhas a 320 px.
- A nota "Projeção estimada…" fica visível junto do resultado.
- Estado em signals; os resultados em `computed()`.
</requirements>

## Subtarefas

- [x] 5.1 Escrever o teste de caracterização **antes** e a função `calcularSimulacao`.
- [x] 5.2 Criar o `SimuladorComponent` e encaixá-lo no lugar reservado da `HomePage` (ou numa página de vitrine, se a
  4.0 ainda não terminou).
- [x] 5.3 Escrever os testes de componente e E2E e o relatório `5_task_relatorio.md`.

## Detalhes de Implementação

Ver techspec.md, **Models/Interfaces** (`EntradaSimulacao`, `ResultadoSimulacao`) e **Testes de Componente**. Usar
`CardComponent` e `SectionHeaderComponent`. Formatar moeda com `Intl.NumberFormat('pt-BR')`, arredondando como o
original (`Math.round`).

### Backend (se aplicável)

- Não se aplica

### Frontend (se aplicável)

- [x] Criar os models e a função pura
- [x] Criar o `SimuladorComponent`
- [x] Estilização dos controles nos dois temas

## Critérios de Sucesso

- Entrada padrão (12, 180, 80.000, 15, média): "R$ 4.097 – R$ 7.416" por mês, valor medido no site atual em 28/12/2026.
- Mesmos resultados do original nos extremos dos controles, conferidos rodando a função original de `index.html` no
  próprio teste ou no navegador.
- Controles operáveis só pelo teclado; alvos ≥ 44 px.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- Não se aplica

### Frontend

- [x] `simulacao.spec.ts`:
  - padrão = 4.097 a 7.416;
  - ano = mês × 12;
  - mínimos e máximos dos 5 controles;
  - as 3 organizações.
- [x] `simulador.component.spec.ts`:
  - valor inicial vindo do cálculo;
  - mudar um controle atualiza o resultado e o `href` do WhatsApp.

### Integração

- [x] `e2e/simulador.spec.ts`:
  - setas do teclado mudam o valor;
  - alvos ≥ 44 px;
  - botão com no máximo 2 linhas a 320 px;
  - axe sem violação `serious` ou `critical`, nos dois temas.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `original/index.html:697-746` (marcação), `:988-1034` (lógica)
- `site/src/app/features/home/simulador/**`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/simulador.spec.ts
```
