# Resumo de Tarefas de Implementação de Redesign do site TD Soluções Logísticas

> Projeto em `site/` (Angular 22 estático + função Vercel em `site/api/`). Não há Java, Spring Boot nem banco
> (decisão do usuário, ver techspec.md). Lista aprovada pelo usuário em 29/12/2026.

## Tarefas

- [x] 1.0 [Integração] Esqueleto Angular estático + função stub + prévia na Vercel (prévia adiada pelo usuário; validado
  no servidor local, ver `1_task_relatorio.md`)
- [x] 2.0 [Frontend] Design system: tokens dos dois temas, anti-flash, `ThemeService`, card e cabeçalho de seção — depende de 1.0; paralela com 6.0
- [x] 3.0 [Frontend] Shell (cabeçalho, rodapé, botão fixo de WhatsApp), conteúdo tipado, `SeoService` e rotas com prerender — depende de 2.0; paralela com 5.0 e 6.0
- [x] 4.0 [Frontend] Página inicial: topo, problema e solução, resumo de serviços, prova — depende de 3.0; paralela com 5.0, 6.0 e 8.0
- [x] 5.0 [Frontend] Simulador com teste de caracterização — depende de 2.0; paralela com 3.0, 4.0 e 6.0
- [x] 6.0 [Backend] Função `/api/contato`: schema zod, Resend, proteções e códigos de resposta (envio real pendente: sem conta Resend nem Vercel) — depende de 1.0; paralela com 2.0 a 5.0
- [ ] 7.0 [Frontend] Formulário de contato ligado à função — depende de 3.0 e 6.0; paralela com 8.0
- [ ] 8.0 [Frontend] Páginas de serviço, política de privacidade e 404 — depende de 3.0; paralela com 4.0, 5.0 e 7.0
- [ ] 9.0 [Integração] Consentimento, GA4, SEO técnico e segurança — depende de 4.0, 5.0, 7.0 e 8.0
- [ ] 10.0 [Integração] Integração final: E2E completo, axe, medidas, Lighthouse, envio real, roteiro do DNS — depende de todas

## Grafo de dependências

```
1.0 ─┬─ 2.0 ─┬─ 3.0 ─┬─ 4.0 ───────┐
     │       │       ├─ 8.0 ───────┤
     │       │       └─ 7.0 ◄─ 6.0 ┼─ 9.0 ── 10.0
     │       └─ 5.0 ───────────────┤
     └─ 6.0 ───────────────────────┘
```
