# Tarefa 9.0: Consentimento, GA4, SEO técnico e segurança

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Esta tarefa liga tudo o que é transversal ao site:

- aviso de cookies com vanilla-cookieconsent;
- GA4 carregado **só depois do aceite**, com os eventos de RF9.2;
- `robots.txt`, `sitemap.xml` gerado a partir das rotas, e JSON-LD de empresa local;
- cabeçalhos de segurança no `vercel.json`;
- regra de limite de requisições da WAF da Vercel em `/api/contato`.

Atende RF8.3, F9 e F10.

**Tipo:** Integração

**Tecnologias:** Angular 22, vanilla-cookieconsent 3.3.1, GA4 (gtag), Vercel (`vercel.json`, WAF)

<requirements>
- **`ConsentService`:** configura o vanilla-cookieconsent com categorias `necessarios` (sempre ligada) e `analytics`,
  com textos em pt-BR, botões "Aceitar" e "Recusar" com o mesmo peso visual, e link para a política. Roda só no
  navegador.
- **`AnalyticsService`:**
  - sem aceite, **nenhuma** requisição a `googletagmanager.com` ou `google-analytics.com`;
  - no aceite, injeta o `gtag.js` com o ID de `conteudo/empresa.ts` (`GA4_ID`, pendente da TD) e chama
    `gtag('consent','update',{analytics_storage:'granted'})`;
  - revogar o aceite para a coleta e **apaga os cookies do GA** (`autoClear` do vanilla-cookieconsent), como promete a política (`politica.page.html`, seção Guarda dos dados; revisão da 8.0).
- **Eventos:**
  - `whatsapp_clique` com `origem` (`fab`, `topo`, `simulador`, `servico:<slug>`, `contato`);
  - `contato_enviado`;
  - `contato_erro` com o tipo;
  - `simulador_interacao`, uma vez por visita.
- **`sitemap.xml`:** gerado por um script de build a partir de `SERVICOS` e das rotas fixas, com a URL absoluta do
  domínio.
- **`robots.txt`:** libera tudo e aponta o sitemap.
- **JSON-LD `LocalBusiness`:** nome, CNPJ, região, telefone e serviços, vindo de `empresa.ts` e `servicos.ts`, pelo
  `SeoService`, na página inicial.
- **Cabeçalhos no `vercel.json`:**
  - `Strict-Transport-Security`;
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Permissions-Policy` mínima;
  - `Content-Security-Policy` liberando só `self`, `fonts.googleapis.com`, `fonts.gstatic.com`,
    `www.googletagmanager.com` e `*.google-analytics.com`.

  A CSP é conferida no navegador: console sem violação nos dois temas, com e sem aceite.
- **Regra da WAF:** em `/api/contato`, ponto de partida de 5 requisições por 10 minutos por IP (decisão da techspec).
  É configurada no painel da Vercel ou no `vercel.json`, se suportado, e documentada no relatório com print.
</requirements>

## Subtarefas

- [ ] 9.1 Criar o `ConsentService` e o `AnalyticsService`, e ligar os eventos nos componentes existentes.
- [ ] 9.2 Criar o script do sitemap no build, o `robots.txt` e o JSON-LD.
- [ ] 9.3 Configurar os cabeçalhos de segurança e conferir a CSP na prévia.
- [ ] 9.4 Configurar a regra da WAF e testar na prévia (6 envios seguidos: o 6º recebe 429).
- [ ] 9.5 Escrever os testes e o relatório `9_task_relatorio.md`.

## Detalhes de Implementação

Ver techspec.md, **Services** (`ConsentService`, `AnalyticsService`, `SeoService`), **Decisões Principais** e **Riscos
Conhecidos** (CSP, cota). PRD F8–F10.

### Backend (se aplicável)

- [ ] Regra da WAF para `/api/contato` (infraestrutura; a função não muda)

### Frontend (se aplicável)

- [ ] Criar `core/consent.service.ts` e `core/analytics.service.ts`
- [ ] Modificar os componentes para disparar os eventos
- [ ] Criar `public/robots.txt` e o script do sitemap
- [ ] Modificar o `vercel.json` (cabeçalhos)

## Critérios de Sucesso

- Sem aceite: 0 requisições a domínios do Google Analytics (as fontes do Google continuam, por decisão).
- Com aceite: o evento `whatsapp_clique` sai com a origem certa (requisição `collect` interceptada).
- `sitemap.xml` com as 6 URLs (início, 4 serviços e política; sem âncoras e **sem `/404`**), válido como XML.
- Console sem violação de CSP; 6º envio seguido devolve 429 na prévia.

## Testes da Tarefa

> Escreva o teste antes; ele precisa falhar sem a mudança (revert-check no relatório).

### Backend

- [ ] Teste manual registrado: rajada de 6 `POST` na prévia, com os status no relatório

### Frontend

- [ ] `analytics.service.spec.ts`: sem consentimento, `evento()` não faz nada; com consentimento, chama `gtag`
- [ ] `consent.service.spec.ts`: aceitar e recusar mudam o estado
- [ ] Teste do script de sitemap: URLs esperadas a partir de `SERVICOS`

### Integração

- [ ] `e2e/consentimento.spec.ts`:
  - recusar dá 0 requisições ao GA;
  - aceitar e clicar no WhatsApp gera o evento com `origem`;
  - aviso operável pelo teclado.
- [ ] `e2e/seo.spec.ts`:
  - `robots.txt` e `sitemap.xml` respondem 200;
  - JSON-LD válido (`JSON.parse`) com `@type` `LocalBusiness`.

<critical>SEMPRE CRIE E EXECUTE OS TESTES DA TAREFA ANTES DE CONSIDERÁ-LA FINALIZADA</critical>

## Arquivos relevantes

- `site/src/app/core/consent.service.ts`, `site/src/app/core/analytics.service.ts`, `site/src/app/core/seo.service.ts`
- `site/public/robots.txt`, `site/scripts/gerar-sitemap.*`, `site/vercel.json`, `site/package.json`

## Comandos de Validação

### Frontend

```bash
cd site && npx ng test --no-watch
cd site && npx ng build
cd site && npx prettier --check src e2e
cd site && npx playwright test e2e/consentimento.spec.ts e2e/seo.spec.ts
```
