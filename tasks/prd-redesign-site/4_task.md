# Tarefa 4.0: Página inicial (topo, problema e solução, serviços, prova)

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa monta a página inicial como **uma narrativa só**. Desafio, Diferenciais e Modalidade deixam de ser seções
separadas, e cada mensagem aparece uma vez. Ela entrega quatro seções: topo, problema e solução, resumo dos serviços
(com link para cada página) e prova (clientes, depoimentos e equipe). O simulador (5.0) e o contato (7.0) ficam com
um espaço reservado. Atende RF1.1–RF1.4, RF5.2–RF5.5 e O1.

**Tipo:** Frontend

**Tecnologias:** Angular 22, SCSS

<requirements>
- **Ordem da página:** topo, problema e solução, serviços, [simulador], prova, [contato], rodapé.
- **Topo** a 390×844, na primeira tela: marca, proposta de valor (texto atual de `original/index.html:562-563`),
  chamada principal (WhatsApp) e uma linha "Atendimento remoto ou híbrido".
- **Problema e solução:** as 4 dores de `original/index.html:618-621` ligadas às 4 frentes, cada uma num
  `CardComponent`.
- **Serviços:** um resumo por frente, com link para `/servicos/<slug>`.
- **Prova:**
  - clientes e depoimentos lidos de `conteudo/`; sem item, a seção some sem deixar espaço vazio;
  - equipe com as fotos `thiago-team.jpg` e `daniela-team.jpg`.
- **Foto do Thiago:** aparece uma vez só (decisão: no topo, `thiago-hero.jpg`, ou na equipe, nunca nas duas).
- **Saem:** marquee, faixa de números ("3 frentes", "24/7", "100%", "2 especialistas") e a seção Modalidade.
- **Contagem de frases:** "remoto ou híbrido" e "sob medida" aparecem no máximo 1 vez cada no texto visível da página.
- **Imagens:** com `width` e `height` declarados; fora da primeira tela, `loading="lazy"` (pode usar `NgOptimizedImage`).
- **Animações:** de entrada só com reduzir movimento desligado; nenhuma animação contínua.
</requirements>

## Subtarefas

- [x] 4.1 Criar `features/home/hero/` e `problema-solucao/` (com `conteudo/dores.ts`).
- [x] 4.2 Criar `features/home/servicos-resumo/`.
- [x] 4.3 Criar `features/home/prova/`, com clientes, depoimentos e equipe.
- [x] 4.4 Montar a `HomePage` com espaços reservados para o simulador e o contato, e preencher o `SeoService` da
  página.
- [x] 4.5 Escrever os testes e o relatório `4_task_relatorio.md` com a altura medida e prints a 390 e 320 px nos dois
  temas.

## Detalhes de Implementação

Ver techspec.md, seções **Componentes** e **Models/Interfaces**, e o PRD (F1, F5). Usar só `CardComponent` e
`SectionHeaderComponent` da 2.0, sem card próprio. Aplicar a checklist da `ui-ux-pro-max`.

### Backend (se aplicável)

- Não se aplica

### Frontend (se aplicável)

- [x] Criar o model `Dor` e `conteudo/dores.ts`
- [x] Criar os componentes das 4 seções e a `HomePage`
- [x] Estilização com os tokens

## Critérios de Sucesso

- Altura de `/` a 390×844, só com estas seções, medida no navegador e registrada. Ela precisa deixar espaço para o
  simulador e o contato dentro de 5.908 px. **Decisão de orçamento:** até 3.000 px para o que esta tarefa entrega.
- Nenhum texto abaixo de 14 px e nenhum alvo abaixo de 44×44 px a 390 e 320 px, nos dois temas.
- Contagem de "remoto ou híbrido" e de "sob medida" ≤ 1 cada.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- Não se aplica

### Frontend

- [x] `prova.component.spec.ts`: sem clientes nem depoimentos, nenhum título de seção vazio é renderizado
- [x] `servicos-resumo.component.spec.ts`: 4 links com os slugs certos
- [x] `home.page.spec.ts`: ordem das seções

### Integração

- [x] `e2e/home.spec.ts`, nos dois temas:
  - altura total ≤ orçamento;
  - texto ≥ 14 px;
  - alvo ≥ 44 px;
  - sem rolagem horizontal a 320, 390, 768 e 1440 px;
  - contagem de frases repetidas;
  - foto do Thiago uma vez;
  - nenhuma violação `serious` ou `critical` do axe.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `original/index.html:562-575` (topo), `:618-621` (dores), `:637-673` (serviços), `:786-801` (equipe)
- `site/src/app/features/home/**`, `site/src/app/conteudo/dores.ts`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/home.spec.ts
```
