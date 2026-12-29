import { expect, test, type Page } from '@playwright/test';

const WHATSAPP = 'https://wa.me/5567992039037';
const SLUGS = [
  'gestao-logistica-operacional',
  'gestao-administrativa-financeira',
  'gestao-documental',
  'treinamentos-capacitacao',
];
const PAGINAS = ['/', ...SLUGS.map((s) => `/servicos/${s}`), '/politica-de-privacidade'];

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const caminho of ['/', '/servicos/gestao-documental']) {
    test(`${caminho}: o botão do WhatsApp já tem o link completo no HTML`, async ({ page }) => {
      await page.goto(caminho);

      // O link completo sai no HTML (RF2.3). Sem JavaScript o botão fixo não aparece, então não
      // cobre nada; o contato fica no topo e no rodapé, também com o link completo.
      const botao = page.locator('app-whatsapp-fab a');
      await expect(botao).toHaveAttribute('href', new RegExp(`^${WHATSAPP}\\?text=`));
      await expect(botao).toBeHidden();
      await expect(
        page.locator(`main a[href^="${WHATSAPP}"], footer a[href^="${WHATSAPP}"]`).first(),
      ).toBeVisible();
      await expect(page.getByText('TD Soluções Logísticas').first()).toBeVisible();
    });
  }
});

test('cada página estática tem título e canonical próprios', async ({ request }) => {
  const vistos = new Set<string>();
  for (const caminho of PAGINAS) {
    const resposta = await request.get(caminho);
    expect(resposta.status(), caminho).toBe(200);
    const html = await resposta.text();

    const titulo = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    expect(titulo, `${caminho} sem <title>`).toBeTruthy();
    expect(canonical, caminho).toBe(`https://tdsolucoeslogisticas.com.br${caminho}`);
    expect(vistos.has(titulo!), `título repetido: ${titulo}`).toBe(false);
    vistos.add(titulo!);
  }
});

// Retângulos visíveis na tela atual: de cada linha de texto (pelas letras, não pela caixa do
// elemento, que pode ocupar a largura toda) e da caixa inteira de cada controle interativo.
async function textosNaPrimeiraTela(page: Page) {
  return page.evaluate(() => {
    const altura = window.innerHeight;
    const caixas: { texto: string; x: number; y: number; w: number; h: number }[] = [];
    const guardar = (texto: string, r: DOMRect) => {
      if (r.width === 0 || r.height === 0 || r.top >= altura || r.bottom <= 0) return;
      caixas.push({ texto: texto.slice(0, 40), x: r.x, y: r.y, w: r.width, h: r.height });
    };

    const percurso = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let no = percurso.nextNode(); no; no = percurso.nextNode()) {
      const texto = no.textContent!.trim();
      const pai = no.parentElement;
      if (!texto || !pai || pai.closest('app-whatsapp-fab, svg, script, style')) continue;
      // Texto só para leitor de tela (`.so-leitor`): o nó de texto devolve o retângulo inteiro,
      // mesmo recortado pela caixa de 1 px, mas nada aparece na tela.
      const caixaDoPai = pai.getBoundingClientRect();
      if (caixaDoPai.width <= 1 && caixaDoPai.height <= 1) continue;
      const estilo = getComputedStyle(pai);
      if (estilo.visibility === 'hidden' || estilo.display === 'none') continue;
      const faixa = document.createRange();
      faixa.selectNodeContents(no);
      for (const r of faixa.getClientRects()) guardar(texto, r);
    }

    for (const el of document.querySelectorAll<HTMLElement>('a, button, input, select, textarea')) {
      if (el.closest('app-whatsapp-fab')) continue;
      guardar(
        el.textContent!.trim() || el.getAttribute('aria-label') || el.tagName,
        el.getBoundingClientRect(),
      );
    }
    return caixas;
  });
}

for (const tamanho of [
  { width: 390, height: 844 },
  { width: 320, height: 568 },
]) {
  for (const caminho of ['/', '/servicos/gestao-documental']) {
    test(`${caminho} a ${tamanho.width} px: marca visível, botão fixo sem cobrir texto e sem rolagem lateral`, async ({
      page,
    }) => {
      await page.setViewportSize(tamanho);
      await page.goto(caminho);
      await page.evaluate(() => document.fonts.ready);

      // O nome em texto precisa estar visível, e não só o logo (RF2.6).
      const nome = page.locator('app-site-header .marca__nome');
      await expect(nome).toBeVisible();
      await expect(nome).toHaveText(/TD Soluções\s+Logísticas/);

      // RF2.2, sem condição: na página longa o botão fixo fica escondido na primeira tela; na
      // página curta ele aparece, e então não pode cruzar texto nenhum.
      const fabLink = page.locator('app-whatsapp-fab a');
      const rolagemPossivel = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      if (rolagemPossivel > 16) {
        await expect(fabLink).toBeHidden();
      } else {
        await expect(fabLink).toBeVisible();
        const fab = (await fabLink.boundingBox())!;
        expect(fab.width).toBeGreaterThanOrEqual(56);
        expect(fab.height).toBeGreaterThanOrEqual(56);
        const cruzam = (await textosNaPrimeiraTela(page)).filter(
          (c) =>
            c.x < fab.x + fab.width &&
            c.x + c.w > fab.x &&
            c.y < fab.y + fab.height &&
            c.y + c.h > fab.y,
        );
        expect(cruzam, JSON.stringify(cruzam)).toEqual([]);
      }

      const rolagem = await page.evaluate(() => ({
        total: document.documentElement.scrollWidth,
        visivel: document.documentElement.clientWidth,
      }));
      expect(rolagem.total).toBeLessThanOrEqual(rolagem.visivel);
    });
  }
}

for (const largura of [390, 320]) {
  test(`a ${largura} px, o fim da página fica livre na altura do botão fixo`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 568 });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

    // Com a reserva do rodapé, todo texto termina acima do botão, em qualquer coluna:
    // não depende de onde a última linha do rodapé quebra.
    const fab = (await page.getByRole('link', { name: 'Falar no WhatsApp' }).boundingBox())!;
    const abaixo = (await textosNaPrimeiraTela(page)).filter((c) => c.y + c.h > fab.y);
    expect(abaixo, JSON.stringify(abaixo)).toEqual([]);
  });
}

test('o rodapé leva à política de privacidade por clique', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Política de privacidade' })
    .click();

  await expect(page).toHaveURL(/\/politica-de-privacidade$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Política de privacidade');
});

test('na página longa, o botão fixo começa escondido e aparece ao rolar meia tela, com 56 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const fab = page.locator('app-whatsapp-fab a');

  await expect(fab).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 500));

  await expect(fab).toBeVisible();
  const caixa = (await fab.boundingBox())!;
  expect(caixa.width).toBeGreaterThanOrEqual(56);
  expect(caixa.height).toBeGreaterThanOrEqual(56);
  expect(caixa.y + caixa.height).toBeLessThanOrEqual(844);
});

test('na página que mal rola, o botão fixo aparece ao chegar no fim', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/politica-de-privacidade');
  const fab = page.locator('app-whatsapp-fab a');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  await expect(fab).toBeVisible();
});
