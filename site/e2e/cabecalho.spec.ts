import { expect, test, type Page } from '@playwright/test';
import { abrirNoTema, temRolagemLateral } from './apoio/medidas';
import { contrasteSobreFoto } from './apoio/contraste-sobre-foto';

// Cabeçalho no estilo do site antigo (`original/index.html:71-82`, `:392-396`), a pedido do usuário
// (29/12/2026): transparente no topo da página inicial, opaco com desfoque e sombra ao descer, e uma
// carreta que anda numa estrada dourada conforme a rolagem, como o capacete de sistemaspillar.com.br.

const alfa = (cor: string) => {
  const m = cor.match(/rgba?\(([^)]+)\)/);
  if (!m) return 1;
  const p = m[1].split(/[,\s/]+/).filter(Boolean);
  return p.length > 3 ? Number(p[3]) : 1;
};

const estiloCabecalho = (page: Page) =>
  page.locator('app-site-header .cabecalho').evaluate((e) => {
    const s = getComputedStyle(e);
    return { fundo: s.backgroundColor, sombra: s.boxShadow, desfoque: s.backdropFilter };
  });

for (const tema of ['light', 'dark'] as const) {
  test(`tema ${tema} a 1280 px: transparente no topo, opaco com sombra ao descer`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await abrirNoTema(page, '/', tema);

    const topo = await estiloCabecalho(page);
    expect(alfa(topo.fundo)).toBe(0);
    expect(topo.sombra).toBe('none');

    await page.mouse.wheel(0, 600);
    await expect
      .poll(async () => alfa((await estiloCabecalho(page)).fundo))
      .toBeGreaterThanOrEqual(0.9);
    const rolado = await estiloCabecalho(page);
    expect(rolado.sombra).not.toBe('none');
    expect(rolado.desfoque).toContain('blur');
  });

  test(`tema ${tema} a 1280 px: no topo, os textos do cabeçalho têm contraste sobre a foto`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await abrirNoTema(page, '/', tema);
    await page.waitForLoadState('networkidle');
    const medidas = await contrasteSobreFoto(
      page,
      page.locator('app-site-header .cabecalho__conteudo'),
      'app-site-header .cabecalho__conteudo',
    );
    for (const m of medidas) expect(m.minimo, m.texto).toBeGreaterThanOrEqual(m.exigido);
  });
}

test('nas páginas de serviço o cabeçalho já começa opaco', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/servicos/gestao-documental');
  expect(alfa((await estiloCabecalho(page)).fundo)).toBeGreaterThanOrEqual(0.9);
});

test('a 1280 px, o menu tem as 6 seções do site antigo e o botão "Fale com a gente"', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Seções da página inicial' });
  const esperado = [
    ['O desafio', 'desafio'],
    ['Soluções', 'solucoes'],
    ['Simulador', 'simulador'],
    ['Diferenciais', 'valor'],
    ['Equipe', 'equipe'],
    ['Contato', 'contato'],
  ];
  for (const [rotulo, ancora] of esperado) {
    const link = nav.getByRole('link', { name: rotulo, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', `/#${ancora}`);
    await expect(page.locator(`#${ancora}`)).toHaveCount(1);
  }
  const cta = page.locator('app-site-header').getByRole('link', { name: 'Fale com a gente' });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute('href', '/#contato');
});

test('no celular, o cabeçalho continua sem contato nem menu (RF2.1)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(
    page.locator('app-site-header').getByRole('link', { name: 'Fale com a gente' }),
  ).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Seções da página inicial' })).toBeHidden();
});

for (const largura of [768, 1024, 1280]) {
  test(`a ${largura} px, o cabeçalho não causa rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    expect(await temRolagemLateral(page)).toBe(false);
  });
}

test('a carreta anda e as rodas giram conforme a rolagem', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const carreta = page.locator('app-site-header .cabecalho__carreta');
  const roda = carreta.locator('.roda').first();
  const ler = async () => ({
    x: (await carreta.boundingBox())!.x,
    giro: await roda.evaluate((e) => getComputedStyle(e).transform),
  });

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(carreta).toBeAttached();
  const inicio = await ler();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(async () => (await ler()).x).toBeGreaterThan(inicio.x + 800);
  await expect(carreta).toBeVisible();
  expect((await ler()).giro).not.toBe(inicio.giro);
});

test('com movimento reduzido, as rodas da carreta não giram', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 2000));
  await page.waitForTimeout(300);
  const giro = await page
    .locator('app-site-header .cabecalho__carreta .roda')
    .first()
    .evaluate((e) => getComputedStyle(e).transform);
  expect(giro).toBe('none');
});

test('a 1280 px, o texto do topo fica pelo menos 114 px abaixo do cabeçalho (50 px a mais)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const cabecalho = (await page.locator('app-site-header .cabecalho').boundingBox())!;
  const conteudo = (await page.locator('#topo .topo__conteudo').boundingBox())!;
  expect(conteudo.y - (cabecalho.y + cabecalho.height)).toBeGreaterThanOrEqual(113);
});

// Pedido do usuário: cabeçalho 10 px mais alto (86 px), para a carreta passar abaixo dos textos.
test('a 1280 px, o cabeçalho tem 86 px e a carreta passa abaixo dos textos do menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 1500));
  const carreta = page.locator('app-site-header .cabecalho__carreta');
  await expect(carreta).toBeVisible();
  expect(Math.round((await page.locator('app-site-header .cabecalho').boundingBox())!.height)).toBe(
    86,
  );

  const fimDosTextos = await page
    .locator('app-site-header .cabecalho__conteudo')
    .evaluate((raiz) => {
      let fim = 0;
      const percurso = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
      for (let no = percurso.nextNode(); no; no = percurso.nextNode()) {
        if (!no.textContent!.trim()) continue;
        const faixa = document.createRange();
        faixa.selectNodeContents(no);
        for (const r of faixa.getClientRects()) fim = Math.max(fim, r.bottom);
      }
      return fim;
    });
  expect((await carreta.boundingBox())!.y).toBeGreaterThanOrEqual(fimDosTextos);
});

// Pedido do usuário: descendo, a carreta vai da esquerda para a direita; subindo, ela vira para a
// esquerda. A estrada dourada não muda.
test('a carreta vira para a esquerda quando a página sobe, e volta ao descer', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const carreta = page.locator('app-site-header .cabecalho__carreta');
  const sentido = () =>
    carreta.evaluate((e) => Math.sign(new DOMMatrix(getComputedStyle(e).transform).a));
  const trilha = () =>
    page
      .locator('app-site-header .cabecalho__trilha')
      .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);

  await page.mouse.wheel(0, 2000);
  await expect.poll(sentido).toBe(1);
  const trilhaDescendo = await trilha();

  await page.mouse.wheel(0, -600);
  await expect.poll(sentido).toBe(-1);
  expect(await trilha()).toBeLessThan(trilhaDescendo);
  expect(await trilha()).toBeGreaterThan(0);

  await page.mouse.wheel(0, 300);
  await expect.poll(sentido).toBe(1);
});
