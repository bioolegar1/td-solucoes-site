# Especificação Técnica — Redesign do site TD Soluções Logísticas

## Resumo Executivo

O site novo é um projeto **Angular 22** com todas as rotas **pré-renderizadas** (`outputMode: "static"`): cada página
sai como HTML pronto em `dist/td-site/browser/`, legível sem JavaScript, e o Angular assume a página no navegador.
Isso foi conferido num projeto de teste gerado com o Angular CLI 22.3.2 em 29/12/2026: rota `servicos/gestao-documental`
virou `browser/servicos/gestao-documental/index.html`. Site e envio do formulário ficam no mesmo projeto **Vercel**
(plano Pro em produção), e o domínio continua com o DNS na Hostinger, apontando para a Vercel.

Não há backend Java nem banco. O único código de servidor é a função `api/contato.ts` da Vercel, que valida o
formulário e chama o **Resend** com a chave guardada só no servidor. O conteúdo da TD (empresa, serviços, clientes e
depoimentos) mora em arquivos TypeScript tipados dentro do projeto. As métricas usam GA4, carregado só depois do aceite
no aviso de cookies (**vanilla-cookieconsent** 3.3.1, MIT).

## Arquitetura do Sistema

### Visão Geral dos Componentes

- **Frontend (Angular):** componentes standalone com OnPush e signals: shell, página inicial (6 seções), modelo de
  página de serviço (4 slugs), política e 404, mais os serviços de tema, SEO, contato, métricas e consentimento.
- **Backend:** não há Spring Boot. Existe uma única função Vercel (`api/contato.ts`, runtime Node) que faz o papel de
  controller e service.
- **API REST:** um endpoint, `POST /api/contato`, na mesma origem do site, sem autenticação.
- **Banco de dados:** não há.
- **Fluxo de dados:** o build gera o HTML a partir de `conteudo/*.ts`; o navegador hidrata; o formulário manda JSON
  para `/api/contato`, que chama o Resend; as métricas vão ao GA4 só com consentimento.

## Design de Implementação

### Frontend (Angular)

#### Componentes

Estrutura de pastas, seguindo `rules/angular.md`:

```
src/app/
  core/        theme.service.ts, seo.service.ts, analytics.service.ts, consent.service.ts, contato.service.ts
  conteudo/    empresa.ts, servicos.ts, clientes.ts, depoimentos.ts, dores.ts
  shared/      card/, section-header/, whatsapp.ts (função pura de URL), icon/
  layout/      site-header/, site-footer/, whatsapp-fab/, theme-toggle/
  features/
    home/      home.page.ts + hero/, problema-solucao/, servicos-resumo/, simulador/, prova/, contato/
    servico/   servico.page.ts
    politica/  politica.page.ts
    nao-encontrada/
```

Regras de desenho que resolvem o PRD:

- **`CardComponent` (RF4.1):** é o único card do site, com variação `destaque | neutro` por `input()`. Nenhuma seção
  define borda, fundo ou sombra própria de card.
- **`SectionHeaderComponent` (RF4.2):** tem rótulo, título e subtítulo, e é o único lugar com numeração. A decisão é
  numerar só as seções da página inicial, com um contador CSS.
- **`WhatsappFabComponent` (RF2.1, RF2.2):** é o único acesso fixo de contato.
  - Fica com `position: fixed`, respeitando `env(safe-area-inset-bottom)`, com alvo de 56 px.
  - A página reserva espaço no fim (`padding-bottom`) para não cobrir conteúdo. A medida é feita no E2E.
- **`whatsappUrl(origem, texto?)` (RF2.3):** é uma função pura em `shared/whatsapp.ts`. O `href` sai calculado no HTML
  pré-renderizado. O número vem de `conteudo/empresa.ts` (`5567992039037`, lido em `original/index.html:935`).
- **`SiteHeaderComponent` (RF2.6):** mostra logo e nome da marca em todas as larguras. No celular tem só o
  `ThemeToggle`; não há botão de contato nem barra inferior.

```typescript
@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"card card--" + variante()' },
  template: `<ng-content />`,
})
export class CardComponent {
  readonly variante = input<'destaque' | 'neutro'>('neutro');
}
```

#### Services

- **`ThemeService`:**
  - Guarda um signal `tema: 'claro' | 'escuro'` e grava em `localStorage('td-theme')`.
  - O tema inicial é aplicado **antes do Angular**, por um script inline no `index.html` que lê o `localStorage` e
    depois `prefers-color-scheme` e põe `data-theme` no `<html>` (RF3.1, RF3.4). O serviço só lê o atributo já aplicado.
- **`SeoService`:** usa `Title` e `Meta` para título, descrição e Open Graph, e mantém o `<link rel="canonical">` e o
  JSON-LD (`LocalBusiness`) por rota. Tudo roda também no prerender (RF10.2–RF10.4).
- **`ContatoService`:** faz `HttpClient.post('/api/contato')` e devolve `ResultadoEnvio`. Chama `provideHttpClient(withFetch())`.
- **`ConsentService` e `AnalyticsService`:**
  - O `ConsentService` configura o vanilla-cookieconsent com a categoria `analytics` e os textos em pt-BR.
  - No aceite, o `AnalyticsService` injeta o `gtag.js` e chama `gtag('consent','update',{analytics_storage:'granted'})`.
  - Sem aceite, nenhum script do Google de métricas carrega (RF8.3).
  - `evento(nome, params)` vira no-op sem consentimento.
- **APIs do navegador** (`localStorage`, `matchMedia`, `gtag`) só dentro de `afterNextRender` ou atrás de
  `isPlatformBrowser`, porque o prerender roda em Node.

```typescript
@Injectable({ providedIn: 'root' })
export class ContatoService {
  private readonly http = inject(HttpClient);
  enviar(dados: ContatoRequest): Observable<ResultadoEnvio> {
    return this.http.post<ContatoResponse>('/api/contato', dados).pipe(
      map(() => 'enviado' as const),
      catchError((e: HttpErrorResponse) => of(e.status === 429 ? 'limite' : e.status === 400 ? 'invalido' : 'erro')),
    );
  }
}
```

#### Models/Interfaces

```typescript
export type Assunto = 'diagnostico' | 'logistica' | 'administrativa' | 'documental' | 'treinamento' | 'outro';

export interface ContatoRequest {
  nome: string; empresa?: string; email: string; telefone?: string;
  assunto: Assunto; mensagem: string;
  website: string;      // campo armadilha (honeypot), deve vir vazio
  decorridoMs: number;  // ms entre o formulário aparecer e o envio, medido no navegador
}
export type ResultadoEnvio = 'enviado' | 'invalido' | 'limite' | 'erro';

export interface Servico { slug: string; titulo: string; resumo: string; itens: string[]; dores: string[]; seo: SeoInfo; }
export interface Depoimento { texto: string; nome: string; cargo: string; empresa: string; autorizado: true; }
export interface Cliente { nome: string; logo?: string; autorizado: true; }
export interface EntradaSimulacao { frota: number; viagens: number; custo: number; horas: number; org: 'baixa' | 'media' | 'boa'; }
export interface ResultadoSimulacao { ecoMin: number; ecoMax: number; horasRecuperadas: number; reducaoErros: number; orgHoje: number; orgTd: number; }
```

- **Autorização (RF5.2, RF5.3, restrição de dados):** `autorizado: true` é um **tipo literal**. Cliente ou depoimento sem
  autorização não compila.
- **Simulador:** a lógica de `original/index.html:995-1019` vira a função pura `calcularSimulacao(e)`. O componente só
  liga os `input[type=range]` a signals e usa `computed()`. O valor inicial sai do cálculo, e não de texto fixo (RF6.3).

#### Rotas

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.page').then(m => m.HomePage) },
  { path: 'servicos/:slug', loadComponent: () => import('./features/servico/servico.page').then(m => m.ServicoPage) },
  { path: 'politica-de-privacidade', loadComponent: () => import('./features/politica/politica.page').then(m => m.PoliticaPage) },
  { path: '**', loadComponent: () => import('./features/nao-encontrada/nao-encontrada.page').then(m => m.NaoEncontradaPage) },
];

// app.routes.server.ts — formato conferido no projeto gerado pelo CLI 22.3.2
export const serverRoutes: ServerRoute[] = [
  { path: 'servicos/:slug', renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SERVICOS.map(s => ({ slug: s.slug })) },
  { path: '**', renderMode: RenderMode.Prerender },
];
```

- **`angular.json`:** `outputMode: "static"`, sem `ssr.entry` (conferido no build de teste: "Prerendered 2 static
  routes").
- **Rolagem:** `withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })` mantém as
  âncoras da página inicial.
- **404:** a Vercel serve a página 404 nas URLs desconhecidas. A configuração fica no `vercel.json` (ver Riscos).

### Backend (Spring Boot)

**Não se aplica.** Decisão do usuário: site estático na Vercel, sem backend Java. O papel equivalente fica em
`api/contato.ts`, na raiz do projeto, em TypeScript, no runtime Node da Vercel (Node 24 fixado no `package.json`,
`engines`).

#### Controllers

O handler `POST` da função, no formato Web padrão documentado pela Vercel (`export async function POST(request: Request)`):

1. Recusa `Origin` fora de `ORIGENS_PERMITIDAS` com 403.
2. Recusa `Content-Type` diferente de JSON com 415.
3. Recusa corpo maior que 10 KB com 413.
4. Valida o corpo com o schema; se falhar, devolve 400 com a lista de campos.
5. Armadilha: com `website` preenchido ou `decorridoMs < 3000`, devolve 200 falso e não envia.
6. Chama `enviarContato()` e traduz o resultado em 200, 429 ou 502.

Os demais métodos recebem 405, que é a resposta padrão da Vercel quando só `POST` é exportado.

#### Services

`enviarContato(dados)` em `api/_lib/enviar-contato.ts`:

- Monta o e-mail em **texto puro** (sem HTML, para não haver injeção de marcação), com todos os campos.
- O assunto é `Novo contato pelo site: <rótulo do assunto>`, e o rótulo vem de um mapa fixo, nunca do texto do
  visitante.
- Chama `resend.emails.send({ from, to, subject, text, replyTo: dados.email })`. O SDK devolve `{ data, error }`; não
  lança exceção.
- Com `error.name` de limite (429), devolve `'limite'`; com qualquer outro erro, devolve `'falha'`.
- Chave e endereços vêm de `process.env`: `RESEND_API_KEY`, `CONTATO_DESTINO`, `CONTATO_REMETENTE` e
  `ORIGENS_PERMITIDAS`.

#### Entities

Não se aplica: não há persistência.

#### Repositories

Não se aplica.

#### DTOs (Records)

Em TypeScript, o schema **zod** 4 (`api/_lib/contato.schema.ts`) define as regras:

- `nome`: de 2 a 100 caracteres.
- `empresa`: até 120 caracteres.
- `email`: formato de e-mail, até 254 caracteres.
- `telefone`: até 30 caracteres.
- `assunto`: enum das 6 opções.
- `mensagem`: de 10 a 3.000 caracteres.
- `website`: string.
- `decorridoMs`: número inteiro ≥ 0 (decisão da revisão da 6.0: duração, e não hora, para o relógio do visitante não interferir).

Todas as strings passam por `trim`. O tipo `ContatoRequest` do frontend é gerado do schema (`z.infer`) e importado
pelos dois lados, para não divergir.

### API REST

#### Endpoints

| Método | Endpoint | Descrição | Request | Response |
|--------|----------|-----------|---------|----------|
| POST | `/api/contato` | Enviar mensagem do formulário | `ContatoRequest` | `{ ok: true }` (200) |
| POST | `/api/contato` | Dados inválidos | idem | `{ erro: 'dados_invalidos', campos: string[] }` (400) |
| POST | `/api/contato` | Origem não permitida | idem | `{ erro: 'origem' }` (403) |
| POST | `/api/contato` | Corpo grande demais | idem | `{ erro: 'tamanho' }` (413) |
| POST | `/api/contato` | Cota do Resend ou limite da WAF | idem | `{ erro: 'limite' }` (429) |
| POST | `/api/contato` | Falha no Resend | idem | `{ erro: 'falha_envio' }` (502) |

#### Schemas de Request/Response

```json
// Request
{ "nome": "string 2-100", "empresa": "string ≤120 (opcional)", "email": "email ≤254",
  "telefone": "string ≤30 (opcional)", "assunto": "diagnostico|logistica|administrativa|documental|treinamento|outro",
  "mensagem": "string 10-3000", "website": "string vazia", "decorridoMs": "number (ms)" }

// Response 200
{ "ok": true }

// Response 4xx/5xx
{ "erro": "dados_invalidos|origem|tamanho|limite|falha_envio", "campos": ["email"] }
```

### Banco de Dados

#### Schema

Não se aplica: não há banco. Os contatos existem só no e-mail entregue e no registro de envios do Resend.

#### Migrations

Não se aplica.

#### Relacionamentos

Não se aplica.

## Abordagem de Testes

### Testes de Unidade (Backend)

Em **Vitest**, que já vem no projeto gerado (`vitest ^5`), em `api/**/*.spec.ts`:

- **Schema:** limites de cada campo, assunto fora do enum e strings só com espaços.
- **Handler:**
  - armadilha preenchida ou envio rápido devolve 200 sem chamar o Resend;
  - origem estranha devolve 403;
  - corpo de 11 KB devolve 413.
- **`enviarContato`**, com o Resend substituído por um falso que devolve `{error:{name:'rate_limit_exceeded'}}` ou
  `{data:{id}}`:
  - devolve `limite`, `falha` ou `ok`;
  - o assunto nunca contém texto do visitante;
  - o corpo é texto puro.

### Testes de Integração (Backend)

Um `POST` real pelo `vercel dev` com chave de teste, e outro em produção na integração, com print da caixa da TD:
a mensagem chega com o "responder para" do visitante (RB4).

### Testes de Componente (Frontend)

Em Vitest com TestBed:

- **`calcularSimulacao`:** caracterização contra o site atual. A entrada padrão (12, 180, 80.000, 15, média) dá
  R$ 4.097 a R$ 7.416, medido no navegador em 28/12/2026; mais os extremos dos 5 controles.
- `whatsappUrl`, `ContatoComponent` (obrigatórios, botão bloqueado, 4 estados), `ThemeService`, `SeoService` (título e
  canonical) e conteúdo (slugs únicos, `seo` preenchido).

Cada correção traz um teste que falha sem ela (revert-check).

### Testes E2E

Em **Playwright** com `@axe-core/playwright`, contra o build estático servido localmente, reaproveitando a medição do
diagnóstico:

- **Altura da página inicial:** no máximo 5.908 px a 390×844 (O1).
- **Por página, nos dois temas, a 320, 390, 768 e 1440 px:**
  - `scrollWidth == clientWidth`;
  - nenhum texto com fonte abaixo de 14 px;
  - nenhum alvo menor que 44×44 px;
  - 0 violações `serious` ou `critical` no axe.
- **Botão fixo:** não cobre elementos com texto na primeira tela, por interseção de retângulos.
- **Sem JavaScript** (`javaScriptEnabled: false`): o `href` do WhatsApp está no HTML, e o texto e a navegação existem.
- **Reduzir movimento** (`reducedMotion: 'reduce'`): nenhuma animação em curso.
- **Consentimento:** sem aceite, nenhuma requisição a `googletagmanager.com` ou `google-analytics.com`; com aceite, o
  evento de clique no WhatsApp é disparado.
- **Formulário:** com `page.route('/api/contato')` falso, nos 4 estados.
- **Lighthouse mobile:** na task de integração, Desempenho ≥ 90, Acessibilidade ≥ 95 e SEO ≥ 95.

## Sequenciamento de Desenvolvimento

### Ordem de Construção

1. **Esqueleto e prévia na Vercel:** Angular estático, `api/contato.ts` respondendo `ok` e `vercel.json` (ver Riscos).
2. **Tokens e tema:** tokens dos dois temas, script anti-flash, `ThemeService`, fontes, card e cabeçalho de seção.
3. **Shell:** cabeçalho, rodapé e botão fixo de WhatsApp.
4. **Conteúdo e SEO:** `conteudo/`, `SeoService`, rotas e prerender dos 4 serviços.
5. **Página inicial:** as 6 seções.
6. **Simulador:** `calcularSimulacao` com a caracterização, depois a interface.
7. **Contato:** schema, função, Resend e formulário.
8. **Serviços, política e 404.**
9. **Consentimento e GA4.**
10. **SEO técnico e segurança:** robots, sitemap gerado de `SERVICOS`, JSON-LD, cabeçalhos e regra da WAF.
11. **Integração:** E2E, axe, medidas, Lighthouse, envio real e roteiro de troca do DNS.

### Dependências Técnicas

- **Conta Vercel:** Hobby basta para as prévias. O plano Pro é obrigatório antes do domínio real.
- **Conta Resend:** com o domínio `tdsolucoeslogisticas.com.br` verificado. Os registros que o Resend pedir entram no
  DNS da Hostinger. Hoje o domínio tem `MX` nulo e `v=spf1 -all` (consulta de 29/12/2026); o painel do Resend diz quais
  registros precisam mudar.
- **E-mail de destino da TD:** informado pelo cliente e guardado só em `CONTATO_DESTINO`.
- **Propriedade GA4:** ID de medição.
- **Conteúdo** (bloqueia só a publicação): CNPJ, razão social, região, clientes, depoimentos com autorização e prazo de
  resposta.

## Monitoramento e Observabilidade

### Backend

- **Logs:** uma linha JSON por chamada, `{ resultado, status, duracaoMs, resendId }`, **sem** nome, e-mail, telefone ou
  mensagem; lida no painel da Vercel.
- **Métricas:** painel do Resend e bloqueios da regra da WAF. Não há health check; a prova é o envio real.

### Frontend

- Sem `console` em produção; erro do formulário vira evento GA4 `contato_erro`; os eventos de RF9.2 formam a linha de
  base de contatos.

## Considerações Técnicas

### Decisões Principais

| Decisão | Por quê | Alternativa rejeitada |
|---|---|---|
| Angular com prerender estático | Decisão do usuário; HTML pronto para busca e sem JavaScript | Página em HTML puro: menos manutenção, mas o usuário escolheu Angular |
| Vercel, site e função juntos | Mesma origem, sem CORS; decisão do usuário | Só a função na Vercel: exigiria CORS e dois deploys |
| Resend com SDK `resend` (Node) | Decisão do usuário; a API não aceita chamada do navegador | Web3Forms, previsto no site atual |
| zod no schema, compartilhado | Uma regra só para frontend e função | Validação duplicada à mão |
| vanilla-cookieconsent 3.3.1 | Biblioteca MIT mantida, com categorias e pt-BR | Banner próprio |
| GA4 só depois do aceite | RF8.3, sem nenhuma requisição antes do aceite | Consent Mode com coleta sem cookie antes do aceite |
| Google Fonts mantido | Decisão do usuário | Fontes hospedadas no próprio site (ver Riscos) |
| Conteúdo em arquivos `.ts` tipados | Autorização checada na compilação; sem CMS | CMS ou JSON sem tipo |

### Riscos Conhecidos

- **Site estático e `api/` no mesmo projeto Vercel não estão documentados para Angular.** A página de Angular da
  Vercel dá 404, e a documentação de funções não cobre o caso. Mitigação: a task 1 publica uma prévia e prova os dois
  juntos antes de tudo. O `vercel.json` fixa `outputDirectory: "dist/td-site/browser"`, `buildCommand` e
  `cleanUrls`.
- **Google Fonts antes do consentimento:** o navegador do visitante envia o IP ao Google em toda visita. É risco de
  LGPD aceito pelo usuário, e a política de privacidade precisa citá-lo.
- **Cota do Resend:** no plano gratuito são 100 por dia e 3.000 por mês. A WAF limita repetição por IP; a decisão de
  ponto de partida é 5 requisições por 10 minutos em `/api/contato`. A WAF tem janela fixa de 10 s a 10 min em todos os
  planos, segundo a documentação da Vercel. Com a cota esgotada, o formulário mostra o estado "limite" com o WhatsApp.
- **DNS e e-mail:** mudar os registros para o Resend sem cuidar do `-all` do SPF pode fazer o e-mail cair em spam. A
  conferência é feita no painel do Resend e num envio real.
- **Troca do DNS para a Vercel:** o site antigo fica na Hostinger como volta rápida até a integração aprovar.
- **CSP com estilos do Angular e scripts do GA4:** a política no `vercel.json` é conferida no navegador, com o console
  sem violação nos dois temas, com e sem consentimento.

### Conformidade com Padrões

- `rules/angular.md`: standalone, OnPush, signals, `input()`, `inject()`, Reactive Forms tipados, `@if`/`@for`,
  `loadComponent`, estrutura `core/features/shared/layout` e SCSS com BEM e tokens. **Desvio:** não há interceptor nem
  guard, porque não há autenticação.
- `rules/java.md` e `rules/spring-boot.md`: **não se aplicam**, porque não há código Java (decisão do usuário). As ideias
  equivalentes valem na função: DTO validado na borda, erro tratado sem exceção vazando e resposta padronizada.
- Skill `ui-ux-pro-max`: a checklist entra na task de integração (toque 44 px, 320/390 px, reduzir movimento, contraste
  nos dois temas, foco visível).

### Arquivos Relevantes e Dependentes

- **Referência:** `original/index.html` (tokens `:31-44`, serviços `:637-673`, formulário `:838-884`, WhatsApp `:935`,
  simulador `:995-1019`) e as 9 imagens, copiadas para `site/public/img/`.
- **Função:** `site/api/contato.ts`, `site/api/_lib/*`, `site/vercel.json`.
- **Frontend:** `site/angular.json`, `site/src/index.html`, `site/src/styles/`, `site/src/app/**` (rotas, `core`,
  `conteudo`, `shared`, `layout`, `features`), `site/public/robots.txt`, `site/e2e/*.spec.ts`.
