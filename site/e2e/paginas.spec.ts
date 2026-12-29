import { expect, test } from '@playwright/test';
import {
  abrirNoTema,
  alvosMenoresQue44,
  temRolagemLateral,
  textosMenoresQue14,
  violacoesGraves,
} from './apoio/medidas';
import { contrasteSobreFoto } from './apoio/contraste-sobre-foto';

const SLUGS = [
  'gestao-logistica-operacional',
  'gestao-administrativa-financeira',
  'gestao-documental',
  'treinamentos-capacitacao',
];

test('as 4 páginas de serviço têm H1, título, descrição e canonical diferentes, no HTML estático', async ({
  request,
}) => {
  const vistos = { h1: new Set<string>(), titulo: new Set<string>(), descricao: new Set<string>() };
  for (const slug of SLUGS) {
    const html = await (await request.get(`/servicos/${slug}`)).text();
    const h1 = html.match(/<h1[^>]*>\s*([^<]+?)\s*</)?.[1] ?? '';
    const titulo = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
    const descricao = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';

    expect(html).toContain(
      `<link rel="canonical" href="https://tdsolucoeslogisticas.com.br/servicos/${slug}">`,
    );
    for (const [chave, valor] of [
      ['h1', h1],
      ['titulo', titulo],
      ['descricao', descricao],
    ] as const) {
      expect(valor, `${slug} sem ${chave}`).not.toBe('');
      expect(vistos[chave].has(valor), `${chave} repetido: ${valor}`).toBe(false);
      vistos[chave].add(valor);
    }
  }
});

test('a página inicial leva a cada serviço por clique', async ({ page }) => {
  for (const slug of SLUGS) {
    await page.goto('/');
    await page.locator(`#solucoes a[href="/servicos/${slug}"]`).click();

    await expect(page).toHaveURL(new RegExp(`/servicos/${slug}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('a política é alcançada por clique no rodapé e no formulário', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Política de privacidade' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidade');

  await page.goto('/');
  await page.locator('#contato').getByRole('link', { name: 'Política de privacidade' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de privacidade');
});

for (const caminho of ['/pagina-que-nao-existe', '/servicos/nao-existe']) {
  test(`${caminho} responde 404 com a página não encontrada`, async ({ page, request }) => {
    const resposta = await request.get(caminho);
    expect(resposta.status()).toBe(404);
    const html = await resposta.text();
    expect(html).toContain('Página não encontrada');
    // O 404.html estático já pede para não indexar, antes de qualquer JavaScript.
    expect(html).toContain('<meta name="robots" content="noindex">');

    await page.goto(caminho);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
    await page.getByRole('link', { name: 'Voltar para a página inicial' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
}

const PAGINAS = [`/servicos/${SLUGS[2]}`, '/politica-de-privacidade', '/pagina-que-nao-existe'];

for (const tema of ['light', 'dark'] as const) {
  for (const largura of [320, 390]) {
    for (const caminho of PAGINAS) {
      test(`${caminho}, tema ${tema}, ${largura} px: texto ≥ 14 px, alvos ≥ 44 px, sem rolagem lateral, axe`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: largura, height: 844 });
        await abrirNoTema(page, caminho, tema);

        expect(await textosMenoresQue14(page)).toEqual([]);
        expect(await alvosMenoresQue44(page)).toEqual([]);
        expect(await temRolagemLateral(page)).toBe(false);
        expect(await violacoesGraves(page)).toEqual([]);
      });
    }
  }
}

test('na página de serviço, o link "Voltar para as soluções" aparece no alto e leva à seção de serviços', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#solucoes a[href="/servicos/gestao-logistica-operacional"]').click();

  const voltar = page.getByRole('link', { name: 'Voltar para as soluções' });
  await expect(voltar).toBeVisible();
  const caixa = (await voltar.boundingBox())!;
  expect(caixa.y).toBeLessThan(200);
  expect(caixa.height).toBeGreaterThanOrEqual(44);

  await voltar.click();
  await expect(page).toHaveURL(/\/#solucoes$/);
  await expect(page.locator('#solucoes')).toBeInViewport();
});

test('na política, o link "Voltar para o início" aparece no alto e leva à página inicial', async ({
  page,
}) => {
  await page.goto('/politica-de-privacidade');
  const voltar = page.getByRole('link', { name: 'Voltar para o início' });

  await expect(voltar).toBeVisible();
  expect((await voltar.boundingBox())!.y).toBeLessThan(200);
  await voltar.click();
  await expect(page).toHaveURL(/\/$/);
});

// Pedido do usuário (29/12/2026): as subpáginas ficavam vazias; cada uma ganha uma foto do site antigo
// na abertura, com o texto legível por cima (contraste medido pixel a pixel).
const FOTOS: [string, string][] = [
  ['/servicos/gestao-logistica-operacional', 'log-highway.jpg'],
  ['/servicos/gestao-administrativa-financeira', 'log-warehouse.jpg'],
  ['/servicos/gestao-documental', 'log-truck-tall.jpg'],
  ['/servicos/treinamentos-capacitacao', 'log-driver.jpg'],
  ['/politica-de-privacidade', 'log-truck-tall.jpg'],
];

for (const [caminho, foto] of FOTOS) {
  test(`${caminho} abre com a foto ${foto}`, async ({ page }) => {
    await page.goto(caminho);

    const fundo = await page
      .locator('.cabeca-foto')
      .evaluate((el) => getComputedStyle(el, '::before').backgroundImage);
    expect(fundo).toContain(foto);
  });
}

for (const tema of ['light', 'dark'] as const) {
  for (const largura of [390, 1440]) {
    for (const [caminho] of FOTOS) {
      test(`${caminho}, tema ${tema}, ${largura} px: texto da abertura com contraste sobre a foto`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: largura, height: 900 });
        await abrirNoTema(page, caminho, tema);
        await page.waitForLoadState('networkidle');

        const medidas = await contrasteSobreFoto(
          page,
          page.locator('.cabeca-foto'),
          '.cabeca-foto',
        );
        expect(medidas.length).toBeGreaterThan(0);
        for (const m of medidas) expect(m.minimo, `${m.texto}`).toBeGreaterThanOrEqual(m.exigido);
      });
    }
  }
}
