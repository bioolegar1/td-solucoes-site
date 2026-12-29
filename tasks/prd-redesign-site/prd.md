# Documento de Requisitos de Produto (PRD) — Redesign do site TD Soluções Logísticas

## Visão Geral

O site atual (`https://tdsolucoeslogisticas.com.br/`, cópia em `original/index.html`) é uma página única que apresenta a
TD Soluções Logísticas, consultoria de gestão logística, administrativa, financeira e documental para transportadoras e
frotas. O público é o dono ou gestor de transportadora, que chega quase sempre pelo celular.

O diagnóstico de 28/12/2026 (Chrome, 390×844) mediu 13,4 telas de celular, três caminhos de contato disputando a tela,
formulário que não envia (chave de exemplo, `index.html:839`), três numerações, tema claro com quatro blocos forçados
escuros, texto de 9,6 px, alvos de 39 px e números genéricos que se contradizem, sem CNPJ, região, clientes ou
depoimentos.

O redesign mantém as **cores** e as **fotos** e entrega uma página curta e confiável, com caminho claro até o contato,
mais páginas de serviço, política de privacidade, métricas e SEO técnico.

## Objetivos

- **O1 — Página inicial curta:** no máximo **7 telas** a 390×844, ou seja, até 5.908 px de altura total, medidos no
  **Decisão do usuário (29/12/2026):** a meta passa a 6.000 px a 390×844 (cerca de 7,1 telas), para caber o
  WhatsApp visível de cada profissional da equipe e o botão de WhatsApp na seção de contato.
  navegador. Hoje são 13,4.
- **O2 — Contato que funciona:** 100% das mensagens válidas do formulário chegam no e-mail da TD, provado por envio
  real em produção. O WhatsApp abre com o número correto mesmo sem JavaScript.
- **O3 — Legibilidade e toque:** nenhum texto visível abaixo de **14 px** e nenhum alvo de toque abaixo de **44×44 px**,
  a 390 e 320 px, medidos no navegador.
- **O4 — Tema coerente:** em cada tema, todas as seções usam a mesma família de fundo, sem bloco forçado no tema
  oposto.
- **O5 — Prova real:** todo número exibido tem origem verificável. Nenhum número genérico permanece.
- **O6 — Medição:** cliques no WhatsApp, envios do formulário e uso do simulador passam a ser contados. Hoje não há
  medição; a primeira vira a linha de base.
- **O7 — Qualidade técnica** (decisão de meta): Lighthouse mobile com Desempenho ≥ 90, Acessibilidade ≥ 95 e SEO ≥ 95,
  e 0 violações sérias ou críticas no axe.

## Histórias de Usuário

**Persona primária:** dono ou gestor de transportadora ou frota, no celular, com pouco tempo, desconfiado de consultoria.

- Como gestor de frota, quero entender em poucos segundos o que a TD faz e para quem, para decidir se continuo lendo.
- Como gestor de frota, quero falar pelo WhatsApp com um toque ou mandar o formulário com confirmação de recebimento,
  para não ficar sem resposta.
- Como gestor de frota, quero simular quanto posso economizar com os dados da minha operação, para justificar a
  conversa.
- Como gestor de frota, quero ver CNPJ, região atendida, clientes e depoimentos, para confiar na empresa.
- Como gestor de frota, quero ler o detalhe de um serviço específico (por exemplo, CT-e e MDF-e), para saber se cobre
  o meu problema.

**Persona secundária:** sócios da TD (Thiago Braga, Daniela de Sousa).

- Como sócio da TD, quero saber quantas pessoas clicaram no WhatsApp ou enviaram o formulário, para avaliar se o site
  gera contatos.

**Casos extremos:** visitante sem JavaScript ou com "reduzir movimento"; tela de 320 px; envio duplicado; bot no
formulário; cota de e-mail esgotada.

## Funcionalidades Principais

### F1 — Página inicial em narrativa única

Junta o que hoje está repetido em Desafio, Diferenciais/Benefícios e Modalidade.

- **RF1.1** A página inicial tem, nesta ordem: topo (proposta de valor e contato), problema e solução, serviços (resumo
  das 4 frentes, com link para cada página), simulador, prova (clientes, depoimentos, equipe), contato e rodapé.
- **RF1.2** Cada mensagem aparece uma vez na página. "Remoto ou híbrido", hoje repetida 4 vezes, e "sob medida", hoje
  3 vezes, aparecem no máximo 1 vez cada.
- **RF1.3** A seção "Modalidade" deixa de existir como seção. A informação vira uma linha no topo ou no contato.
- **RF1.4** Sai a faixa em movimento (marquee). A foto do Thiago aparece uma vez só.
  **Decisão do usuário (29/12/2026):** a foto do Thiago volta ao topo, como no site antigo, só a partir de 768 px (no
  celular o topo fica sem foto, para manter a meta O1). A seção da equipe mantém a foto pequena dele, então no
  tablet e no PC ele aparece duas vezes.

### F2 — Caminho de contato único no mobile

- **RF2.1** No celular há **um** acesso fixo ao contato, o botão do WhatsApp. O botão-ícone do cabeçalho e a barra
  inferior de 5 itens deixam de existir.
  **Decisão do usuário (29/12/2026), cabeçalho:** a partir de 768 px o cabeçalho segue o site antigo, com o
  botão "Fale com a gente" e, a partir de 1200 px, o menu das 6 seções (com "Contato"). Fica preso no topo,
  transparente sobre o topo da página inicial e opaco com sombra ao rolar, com uma carreta que anda conforme a
  rolagem. No celular continua sem menu e sem contato no cabeçalho.
  **Decisão do usuário (29/12/2026):** para cumprir o RF2.2, o botão fixo aparece só depois de rolar meia tela ou no
  fim da página, e não aparece sem JavaScript. Nesses casos o contato é o botão do topo ou da página e o link do
  rodapé, ambos com o endereço completo no HTML.
- **RF2.2** O acesso fixo não cobre texto nem botões de nenhuma seção na primeira tela, medido a 390 e 320 px.
- **RF2.3** Todo link de WhatsApp tem o endereço completo no HTML servido (`https://wa.me/5567992039037`, número lido em
  `index.html:935`), sem depender de JavaScript.
- **RF2.4** O formulário mantém os campos e obrigatórios de hoje (`index.html:844-878`).
- **RF2.5** O envio mostra enviando, enviado ou erro (com o WhatsApp como alternativa) e bloqueia o botão enquanto
  envia.
- **RF2.6** O cabeçalho mostra o nome da marca também no celular. Hoje só aparece o logo (`index.html:282`).

### F3 — Tema claro e escuro

- **RF3.1** Na primeira visita, o site segue a preferência de tema do sistema do visitante.
- **RF3.2** O botão de troca de tema continua, e a escolha fica lembrada no navegador.
- **RF3.3** Cada tema é completo: nenhuma seção força o tema oposto. As fotos de fundo recebem o tratamento de cor do
  tema ativo.
- **RF3.4** O site não pisca no tema errado ao carregar.

### F4 — Sistema visual único

- **RF4.1** Um único estilo de card para todos os blocos de conteúdo.
- **RF4.2** No máximo um sistema de numeração no site.
- **RF4.3** Cores mantidas como tokens (`index.html:31-44`): azul-marinho `#040c18`, `#061227`, `#0a1c38`, `#102a50`;
  dourado `#f6b50c`, `#ffd45e`, `#cf9400`; WhatsApp `#25d366`. Contraste mínimo WCAG AA.
- **RF4.4** As 9 imagens atuais são mantidas (3 fotos da equipe, 4 fundos, `og-image.jpg`, `favicon.png`). Podem ser
  recortadas e convertidas de formato, sem trocar a imagem.
- **RF4.5** Animações respeitam "reduzir movimento". Nada se move sem parar (hoje: marquee, botão "pulando", pulsos e
  parallax).

### F5 — Prova real

- **RF5.1** O rodapé mostra razão social, CNPJ, região atendida, e-mail e WhatsApp.
- **RF5.2** Há uma seção com logos ou nomes de clientes que autorizaram o uso.
- **RF5.3** Há depoimentos com nome, cargo e empresa, cada um autorizado.
- **RF5.4** A faixa de números atual ("3 frentes", "24/7", "100% sob medida", "2 especialistas") é removida.
- **RF5.5** Os prazos prometidos são coerentes em todo o site, com um prazo de resposta só.

### F6 — Simulador mantido

- **RF6.1** Mantém os 5 controles: frota (1–120), viagens/mês (10–3.000), custo mensal (R$ 5.000–600.000),
  horas/semana (2–80) e organização (Baixa, Média, Boa).
- **RF6.2** Mantém os 4 resultados (economia mensal e anual, horas recuperadas, redução de retrabalho, nível de
  organização), com a mesma fórmula de hoje (`index.html:995-1019`).
- **RF6.3** O valor exibido antes da interação é o calculado pela fórmula. Hoje o HTML mostra "R$ 4.000 – R$ 7.200" e o
  cálculo dá "R$ 4.097 – R$ 7.416".
- **RF6.4** Os controles atendem 44 px de toque e são operáveis por teclado.
- **RF6.5** O botão "Quero essa projeção na prática" abre o WhatsApp com o resumo da simulação, como hoje
  (`index.html:1020-1026`), e cabe em no máximo 2 linhas a 320 px.
- **RF6.6** A nota de estimativa permanece visível junto do resultado.

### F7 — Páginas de serviço

- **RF7.1** Há uma página para cada frente, cada uma com endereço próprio:
  - Gestão Logística e Operacional;
  - Gestão Administrativa e Financeira;
  - Gestão Documental (CT-e e MDF-e);
  - Treinamentos e Capacitação.
- **RF7.2** Cada página tem problema, o que a TD faz (itens hoje em `index.html:637-673`), como funciona e uma chamada
  para contato.
- **RF7.3** Cada página tem título, descrição e cabeçalho H1 próprios.

### F8 — Privacidade (LGPD)

- **RF8.1** Uma página de política de privacidade diz quais dados o formulário coleta, para quê, quem recebe (incluindo
  o serviço de e-mail), por quanto tempo ficam, como pedir exclusão e quem é o controlador (razão social e CNPJ).
- **RF8.2** O formulário tem um link para a política, ao lado do botão de envio.
- **RF8.3** As métricas só carregam depois do consentimento do visitante. Recusar não quebra nenhuma função do site.

### F9 — Métricas de acesso

- **RF9.1** Com consentimento, o site registra visitas por página.
- **RF9.2** Registra eventos de clique no WhatsApp (com a origem: botão fixo, simulador, página de serviço ou contato),
  envio do formulário com sucesso ou erro e interação com o simulador.

### F10 — SEO técnico

- **RF10.1** O site publica `robots.txt` e `sitemap.xml`, com todas as páginas. Hoje os dois dão 404, conferido em
  28/12/2026.
- **RF10.2** Cada página tem canonical, título, descrição e Open Graph próprios.
- **RF10.3** Há dados estruturados de empresa local, com nome, CNPJ, região, telefone e serviços.
- **RF10.4** O conteúdo de cada página está no HTML servido, sem depender de JavaScript para ser lido por buscadores.

## Requisitos de Frontend (Angular)

- **Componentes:** cabeçalho, botão fixo de WhatsApp, topo, problema/solução, resumo de serviços, simulador, prova,
  formulário, aviso de consentimento, rodapé, modelo de página de serviço e página de política.
- **Rotas:** página inicial, 4 páginas de serviço, política de privacidade e "não encontrada". As âncoras da página
  inicial continuam funcionando.
- **Validação do formulário:** obrigatórios e formato de e-mail, limite de tamanho por campo, erro junto do campo e
  anunciado ao leitor de tela.
- **Estados:** enviando, sucesso, erro e cota esgotada. Nos erros, o WhatsApp aparece como alternativa.
- **Responsividade:** referência em 320, 390, 768 e 1440 px, sem rolagem horizontal.
- **Acessibilidade:** WCAG 2.2 AA, foco visível, teclado completo, texto alternativo nas fotos, 0 violações sérias ou
  críticas no axe.
- **Sem JavaScript:** texto, links de WhatsApp e navegação funcionam. Simulador e envio podem depender de JavaScript.

## Requisitos de Backend (Spring Boot)

**Não há backend Spring Boot.** Decisão do usuário: Angular estático. O único ponto que roda no servidor é o envio do
formulário pelo **Resend**. Pela documentação do Resend, a API recusa chamadas do navegador (CORS) e a chave não pode
ficar no código do cliente.

- **RB1** Um ponto de envio no servidor recebe o formulário, valida os campos e chama o Resend com a chave guardada
  só no servidor.
- **RB2** Recusa envio de bot (campo armadilha) e limita repetição por origem.
- **RB3** Devolve ao site um resultado distinto para sucesso, dados inválidos, cota esgotada (HTTP 429 do Resend) e
  falha.
- **RB4** O e-mail chega à caixa da TD com todos os campos e com "responder para" igual ao e-mail do visitante.
- **RB5** O remetente usa o domínio `tdsolucoeslogisticas.com.br`, verificado no Resend.

## Requisitos de Dados

- **Sem banco de dados.** O site não guarda os contatos. Eles existem só no e-mail recebido e no registro de envios do
  Resend.
- **O conteúdo fica em arquivos do projeto:** dados da empresa (razão social, CNPJ, região, e-mail, WhatsApp), clientes
  (nome, logo, autorização), depoimentos (texto, nome, cargo, empresa, autorização) e os 4 serviços.
- **Restrição de integridade:** cliente ou depoimento sem autorização registrada não é publicado.

## Experiência do Usuário

- **Jornada principal no celular:** proposta de valor e contato na primeira tela, depois problema, serviços, simulador e
  prova, e por fim WhatsApp ou formulário.
- **Jornada alternativa:** o visitante chega por busca a uma página de serviço e vai direto ao contato.
- **Primeira tela a 390×844:** marca, proposta de valor, chamada principal e acesso ao WhatsApp, sem texto coberto pelo
  botão fixo.
- **Mínimos medidos:** texto ≥ 14 px, toque ≥ 44×44 px, contraste AA nos dois temas, botões com no máximo 2 linhas a
  320 px.
- **Movimento:** com "reduzir movimento" ativo, nenhuma animação de entrada, parallax ou animação contínua.

## Restrições Técnicas de Alto Nível

- **Hospedagem** (decisão do usuário, 29/12/2026): site e ponto de envio na **Vercel**, plano **Pro** em produção (os
  Termos da Vercel restringem o Hobby a uso não comercial). O domínio continua o mesmo, com o DNS na Hostinger
  apontando para a Vercel. As páginas são servidas como arquivos estáticos gerados de antemão.
- **Resend:** plano gratuito com 100 e-mails por dia e 3.000 por mês (documentação consultada em 29/12/2026). Envio
  bloqueado pela cota volta 429 e não é reenviado. Exige verificar o domínio no DNS.
- **LGPD:** a política de privacidade e o consentimento para as métricas são obrigatórios antes de publicar.
- **Desempenho:** Lighthouse mobile ≥ 90. Hoje as 9 imagens somam cerca de 1,1 MB, sem `width/height` nem `lazy`.
- **Segurança:** nenhuma chave no código do navegador. O número de WhatsApp continua público, porque é o canal de
  venda.
- **Dependências de conteúdo** (bloqueiam a publicação, não o desenvolvimento): a TD fornece CNPJ, razão social, região
  atendida, e-mail de recebimento, lista de clientes com autorização, depoimentos com autorização e o prazo de
  resposta oficial.

## Fora de Escopo

- Backend próprio, banco de dados, painel de contatos, CRM ou automação de marketing.
- Fotos novas, paleta nova ou nova identidade visual.
- Mudar a fórmula do simulador ou buscar fonte para as "médias do setor".
- Blog, área do cliente, login, chat ao vivo, multi-idioma, anúncios pagos e redes sociais.
- Troca de domínio ou de registrador.
