import { expect, test } from '@playwright/test';
import {
  abrirNoTema,
  alvosMenoresQue44,
  temRolagemLateral,
  textosMenoresQue14,
  violacoesGraves,
} from './apoio/medidas';

// Orçamento da tarefa 4.0 (decisão): até 3.000 px de conteúdo a 390×844, para o simulador e o
// contato caberem depois dentro dos 5.908 px da página inteira (PRD O1).
const ORCAMENTO_CONTEUDO = 3000;

for (const tema of ['light', 'dark'] as const) {
  test.describe(`tema ${tema}`, () => {
    test('a 390×844, o conteúdo da página inicial cabe no orçamento', async ({ page }, info) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await abrirNoTema(page, '/', tema);

      const alturas = await page.evaluate(() => ({
        conteudo: Math.round(document.querySelector('main')!.getBoundingClientRect().height),
        pagina: document.documentElement.scrollHeight,
      }));
      console.log(`altura ${tema}: ${JSON.stringify(alturas)}`);
      await info.attach(`altura-${tema}`, {
        body: JSON.stringify(alturas),
        contentType: 'application/json',
      });

      expect(alturas.conteudo).toBeLessThanOrEqual(ORCAMENTO_CONTEUDO);
    });

    test('a primeira tela a 390×844 tem a proposta, o WhatsApp e o atendimento remoto ou híbrido', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await abrirNoTema(page, '/', tema);

      const naPrimeiraTela = async (alvo: ReturnType<typeof page.locator>) => {
        const caixa = await alvo.boundingBox();
        return caixa !== null && caixa.y + caixa.height <= 844;
      };
      expect(await naPrimeiraTela(page.getByRole('heading', { level: 1 }))).toBe(true);
      expect(
        await naPrimeiraTela(
          page.locator('#topo').getByRole('link', { name: /Solicitar diagnóstico/ }),
        ),
      ).toBe(true);
      expect(
        await naPrimeiraTela(page.locator('#topo').getByText('Atendimento remoto ou híbrido')),
      ).toBe(true);
    });

    for (const largura of [320, 390]) {
      test(`a ${largura} px: texto ≥ 14 px, alvos ≥ 44 px e axe sem violação grave`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: largura, height: 844 });
        await abrirNoTema(page, '/', tema);

        expect(await textosMenoresQue14(page)).toEqual([]);
        expect(await alvosMenoresQue44(page)).toEqual([]);
        expect(await violacoesGraves(page)).toEqual([]);
      });
    }

    for (const largura of [320, 390, 768, 1440]) {
      test(`a ${largura} px, sem rolagem lateral`, async ({ page }) => {
        await page.setViewportSize({ width: largura, height: 900 });
        await abrirNoTema(page, '/', tema);

        expect(await temRolagemLateral(page)).toBe(false);
      });
    }
  });
}

test('cada mensagem aparece uma vez: "remoto ou híbrido" e "sob medida" no máximo 1 vez', async ({
  page,
}) => {
  await page.goto('/');
  const texto = (await page.locator('body').innerText()).toLowerCase();

  expect(texto.split('remoto ou híbrido').length - 1).toBeLessThanOrEqual(1);
  expect(texto.split('sob medida').length - 1).toBeLessThanOrEqual(1);
});

test('a foto do Thiago aparece uma vez só, sem faixa em movimento nem faixa de números', async ({
  page,
}) => {
  await page.goto('/');

  const fotos = await page
    .locator('img')
    .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).getAttribute('src') ?? ''));
  expect(fotos.filter((src) => src.includes('thiago')).length).toBe(1);
  const texto = await page.locator('body').innerText();
  for (const removido of ['3 frentes', '24/7', '100%', '2 especialistas']) {
    expect(texto, removido).not.toContain(removido);
  }
  expect(await page.locator('.marquee, [class*="marquee"]').count()).toBe(0);
});

test('as imagens declaram largura e altura, e as de fora da primeira tela carregam sob demanda', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const imagens = await page.locator('main img').evaluateAll((imgs) =>
    imgs.map((img) => ({
      src: img.getAttribute('src'),
      width: img.getAttribute('width'),
      height: img.getAttribute('height'),
      loading: img.getAttribute('loading'),
      topo: img.getBoundingClientRect().top + window.scrollY,
    })),
  );
  expect(imagens.length).toBeGreaterThan(0);
  for (const img of imagens) {
    expect(img.width, `${img.src} sem width`).toBeTruthy();
    expect(img.height, `${img.src} sem height`).toBeTruthy();
    if (img.topo > 844) expect(img.loading, `${img.src} fora da primeira tela`).toBe('lazy');
  }
});

test('as âncoras do site antigo continuam levando às seções', async ({ page }) => {
  await page.goto('/');
  for (const id of ['topo', 'desafio', 'solucoes', 'simulador', 'equipe', 'contato']) {
    expect(await page.locator(`#${id}`).count(), `#${id}`).toBe(1);
  }
});

test('o link "Pular para o conteúdo" é o primeiro do teclado e leva ao conteúdo', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');

  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(pular).toBeFocused();
  await expect(pular).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});
