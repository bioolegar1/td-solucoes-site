# Tarefa 2.0: Design system e tema (claro e escuro)

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa cria a base visual que todas as outras usam:

- tokens de cor dos dois temas, a partir das cores atuais;
- tema inicial pela preferência do sistema, sem piscar;
- botão de troca de tema;
- fontes;
- os dois únicos componentes visuais compartilhados: `CardComponent` e `SectionHeaderComponent`.

Atende RF3.1–RF3.4, RF4.1–RF4.3 e RF4.5.

**Tipo:** Frontend

**Tecnologias:** Angular 22, SCSS

<requirements>
- Usar as cores de `original/index.html:31-44` **sem trocar a paleta**. Cada tema define tokens semânticos (`--cor-fundo`,
  `--cor-superficie`, `--cor-texto`, `--cor-texto-suave`, `--cor-destaque`, `--cor-borda`...). Nenhum componente usa cor
  fixa.
- Contraste de texto ≥ 4,5:1 nos dois temas, e ≥ 3:1 em bordas e ícones com significado.
- Script inline no `src/index.html`, antes de qualquer CSS: lê `localStorage('td-theme')`, senão
  `prefers-color-scheme`, e grava `data-theme` no `<html>`. O acesso ao `localStorage` fica em `try/catch`.
- `ThemeService` com signal `tema`. Grava no `localStorage` só no navegador (`afterNextRender` ou
  `isPlatformBrowser`).
- `ThemeToggleComponent`: botão com nome acessível, `aria-pressed` e alvo de 44×44 px.
- Fontes Anton, Archivo e Inter pelo Google Fonts, com `preconnect` e `display=swap` (decisão do usuário).
- Escala de texto com mínimo de 14 px (`0.875rem`) para qualquer texto.
- `@media (prefers-reduced-motion: reduce)` zera transições e animações globais.
- `CardComponent` com `variante = input<'destaque'|'neutro'>()`: é o **único** estilo de card do site.
- `SectionHeaderComponent` com rótulo, título e subtítulo. É o único lugar com numeração, feita por contador CSS só
  quando `numerada = input(false)` vale `true`.
</requirements>

## Subtarefas

- [ ] 2.1 Criar `src/styles/_tokens.scss`, `_temas.scss`, `_base.scss` e `_tipografia.scss` (mobile-first, BEM).
- [ ] 2.2 Criar o script anti-flash no `index.html` e o `ThemeService`.
- [ ] 2.3 Criar o `ThemeToggleComponent`.
- [ ] 2.4 Criar o `CardComponent` e o `SectionHeaderComponent` em `src/app/shared/`.
- [ ] 2.5 Criar uma página temporária `/_vitrine` (só em desenvolvimento, fora do prerender de produção) que mostra os
  componentes nos dois temas para conferência.
- [ ] 2.6 Escrever os testes e o relatório `2_task_relatorio.md` com prints dos dois temas.

## Detalhes de Implementação

Ver techspec.md, seções **Componentes** (`CardComponent`, `SectionHeaderComponent`), **Services** (`ThemeService`) e
**Decisões Principais**. Aplicar a checklist da skill `ui-ux-pro-max` (contraste nos dois temas, foco visível,
reduzir movimento).

### Backend (se aplicável)

- Não se aplica

### Frontend (se aplicável)

- [ ] Criar `core/theme.service.ts`
- [ ] Criar `layout/theme-toggle/`, `shared/card/` e `shared/section-header/`
- [ ] Estilização SCSS com tokens

## Critérios de Sucesso

- Primeira visita com o sistema em escuro abre no escuro; com o sistema em claro abre no claro. A escolha manual
  prevalece depois de recarregar.
- Nenhum quadro inicial no tema errado (E2E abaixo).
- Contraste AA medido nos dois temas para texto normal, texto suave e destaque, com os valores no relatório.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- Não se aplica

### Frontend

- [ ] `theme.service.spec.ts`: alterna, grava e lê o atributo já aplicado
- [ ] `theme-toggle.component.spec.ts`: `aria-pressed` e nome acessível mudam com o tema
- [ ] `card.component.spec.ts` e `section-header.component.spec.ts`: variante e numeração

### Integração

- [ ] `e2e/tema.spec.ts`:
  - com `colorScheme: 'dark'` e `'light'`, o `data-theme` já vem certo no primeiro `DOMContentLoaded`;
  - a troca persiste após recarregar;
  - com `reducedMotion: 'reduce'`, `getAnimations()` vazio.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `original/index.html:31-44` (cores)
- `site/src/index.html`, `site/src/styles/**`, `site/src/styles.scss`
- `site/src/app/core/theme.service.ts`, `site/src/app/layout/theme-toggle/**`, `site/src/app/shared/card/**`,
  `site/src/app/shared/section-header/**`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/tema.spec.ts
```
