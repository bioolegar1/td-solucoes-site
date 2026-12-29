# Tarefa 10.0: Integração final

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa prova que o site inteiro cumpre o PRD antes de ir ao ar. Ela roda:

- todas as suítes;
- a medição completa no navegador (4 larguras, 2 temas);
- axe e Lighthouse;
- um envio real pelo Resend.

Também escreve o roteiro de troca do DNS. **Não troca o DNS nem publica no domínio real**: isso só acontece com ordem
explícita do usuário.

**Tipo:** Integração

**Tecnologias:** Playwright, `@axe-core/playwright`, Lighthouse, Vercel, Resend

<requirements>
- Suítes inteiras verdes: `ng test`, `vitest` da API, `ng build` e `playwright test`.
- `e2e/medidas.spec.ts`: para cada página (início, 4 serviços, política, 404), nos temas claro e escuro, a 320, 390, 768
  e 1440 px:
  - sem rolagem horizontal;
  - nenhum texto visível abaixo de 14 px;
  - nenhum alvo de toque abaixo de 44×44 px;
  - 0 violações `serious` ou `critical` no axe;
  - botão fixo sem cobrir texto na primeira tela.
- Altura de `/` ≤ 5.908 px a 390×844 (O1), com o número registrado.
- Sem JavaScript: texto, links de WhatsApp e navegação funcionam em todas as páginas.
- Reduzir movimento: nenhuma animação em curso.
- Nenhuma ocorrência de `re_` (chave do Resend) nem de `PENDENTE` em `dist/td-site/browser/**`. `PENDENTE` só pode
  sobrar se o usuário autorizar a publicação sem o dado.
- Lighthouse mobile na prévia: Desempenho ≥ 90, Acessibilidade ≥ 95 e SEO ≥ 95, com o relatório HTML salvo.
- Envio real pela prévia para o e-mail de destino da TD: chegou, com "responder para" certo e fora do spam, com print.
- Prévia aprovada pelo usuário (prints a 390 px nos dois temas no relatório).
- `ROTEIRO-DNS.md` com o passo a passo:
  1. Plano Pro ativo.
  2. Domínio adicionado na Vercel.
  3. Registros na Hostinger.
  4. Conferir o certificado.
  5. Volta rápida para a Hostinger se algo falhar.
</requirements>

## Subtarefas

- [ ] 10.1 Rodar todas as suítes e corrigir o que quebrar (cada correção com revert-check).
- [ ] 10.2 Escrever e rodar `e2e/medidas.spec.ts`, `e2e/sem-js.spec.ts` e a varredura do build.
- [ ] 10.3 Rodar o Lighthouse na prévia e salvar os relatórios.
- [ ] 10.4 Fazer o envio real e conferir a entrega.
- [ ] 10.5 Escrever o `ROTEIRO-DNS.md` e o `RESULTADO-FINAL.md`, com a tabela "objetivo do PRD → evidência" (O1 a O7)
  e as pendências de conteúdo da TD.

## Detalhes de Implementação

Ver techspec.md, **Abordagem de Testes** (E2E), **Dependências Técnicas** e **Riscos Conhecidos**. Reaproveitar a
lógica de medição usada no diagnóstico (texto < 14 px, alvo < 44 px, rolagem horizontal).

### Backend (se aplicável)

- [ ] Envio real pela função publicada na prévia

### Frontend (se aplicável)

- [ ] Specs de medição e sem JavaScript

## Critérios de Sucesso

- Tabela O1–O7 com a evidência de cada objetivo (número medido, saída de teste, relatório do Lighthouse ou print).
- Zero itens vermelhos sem justificativa aceita pelo usuário.

## Testes da Tarefa

### Backend

- [ ] `npx vitest run --config vitest.api.config.ts` inteiro

### Frontend

- [ ] `npx ng test --no-watch` inteiro

### Integração

- [ ] `npx playwright test` inteiro, incluindo `medidas.spec.ts` e `sem-js.spec.ts`
- [ ] Lighthouse e envio real registrados

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `site/e2e/medidas.spec.ts`, `site/e2e/sem-js.spec.ts`
- `tasks/prd-redesign-site/ROTEIRO-DNS.md`, `tasks/prd-redesign-site/RESULTADO-FINAL.md`

## Comandos de Validação

### Backend

```bash
cd site && npx vitest run --config vitest.api.config.ts
```

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src api e2e
cd site && npx playwright test
cd site && npx lighthouse <url-da-previa> --preset=perf --form-factor=mobile --output=html --output-path=./lighthouse.html
```
