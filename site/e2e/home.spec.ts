import { expect, test } from '@playwright/test';
import {
  abrirNoTema,
  alvosMenoresQue44,
  temRolagemLateral,
  textosMenoresQue14,
  violacoesGraves,
} from './apoio/medidas';
import { contrasteSobreFoto } from './apoio/contraste-sobre-foto';

// Meta O1 do PRD: a página inteira a 390×844 com no máximo 6.000 px. Era 5.908 (7 telas); o usuário a
// subiu em 29/12/2026, para caber o WhatsApp da equipe e do contato.
const META_PAGINA = 6000;

for (const tema of ['light', 'dark'] as const) {
  test.describe(`tema ${tema}`, () => {
    test('a 390×844, a página inicial inteira cabe na meta O1', async ({ page }, info) => {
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

      expect(alturas.pagina).toBeLessThanOrEqual(META_PAGINA);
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

test('sem faixa em movimento nem faixa de números', async ({ page }) => {
  await page.goto('/');

  const texto = await page.locator('body').innerText();
  for (const removido of ['3 frentes', '24/7', '100%', '2 especialistas']) {
    expect(texto, removido).not.toContain(removido);
  }
  expect(await page.locator('.marquee, [class*="marquee"]').count()).toBe(0);
});

// Decisão do usuário (29/12/2026): a foto do Thiago volta ao topo, como no site antigo, só a partir
// de 768 px; no celular o topo fica sem foto, para manter a meta O1. A equipe mantém a foto pequena.
test('no tablet e no PC, a foto do Thiago aparece no topo, ao lado do texto', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  const foto = page.locator('#topo img[src="img/thiago-hero.jpg"]');

  await expect(foto).toBeVisible();
  await expect(foto).toHaveAttribute('alt', /Thiago Braga/);
  const caixaFoto = (await foto.boundingBox())!;
  const caixaTitulo = (await page.locator('#topo h1').boundingBox())!;
  expect(caixaFoto.x).toBeGreaterThan(caixaTitulo.x + caixaTitulo.width - 1);
  expect(caixaFoto.y).toBeLessThan(768);
});

for (const largura of [320, 390]) {
  test(`a ${largura} px, o topo fica sem foto e a equipe mantém a foto do Thiago`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 844 });
    await page.goto('/');

    await expect(page.locator('#topo img')).toBeHidden();
    await expect(page.locator('#equipe img[src="img/thiago-team.jpg"]')).toHaveCount(1);
  });
}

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

for (const largura of [1024, 1440]) {
  test(`a ${largura} px, os dois cards da equipe têm a mesma altura`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');

    const alturas = await page
      .locator('#equipe app-card.pessoa')
      .evaluateAll((cards) => cards.map((c) => Math.round(c.getBoundingClientRect().height)));
    expect(alturas).toHaveLength(2);
    expect(Math.abs(alturas[0] - alturas[1])).toBeLessThanOrEqual(1);
  });
}

for (const tema of ['light', 'dark'] as const) {
  for (const largura of [390, 1440]) {
    test(`tema ${tema} a ${largura} px: o texto do topo tem contraste sobre a foto de fundo`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: largura, height: 900 });
      await abrirNoTema(page, '/', tema);
      // A foto de fundo vem do CSS; a do Thiago só existe no tablet e no PC. Espera a rede parar.
      await page.waitForLoadState('networkidle');

      const medidas = await contrasteSobreFoto(page, page.locator('#topo'), '#topo');
      await info.attach(`contraste-topo-${tema}-${largura}`, {
        body: JSON.stringify(medidas, null, 2),
        contentType: 'application/json',
      });
      console.log(
        `topo ${tema} ${largura}: ` + medidas.map((m) => `${m.texto}=${m.minimo}`).join(' | '),
      );

      expect(medidas.length).toBeGreaterThan(3);
      for (const m of medidas) expect(m.minimo, m.texto).toBeGreaterThanOrEqual(m.exigido);
    });
  }
}

for (const [largura, minimo] of [
  [390, 112],
  [1280, 160],
] as const) {
  test(`a ${largura} px, as fotos da equipe têm pelo menos ${minimo} px de largura`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');

    const larguras = await page
      .locator('#equipe .pessoa__foto')
      .evaluateAll((fotos) => fotos.map((f) => Math.round(f.getBoundingClientRect().width)));
    expect(larguras).toHaveLength(2);
    for (const l of larguras) expect(l).toBeGreaterThanOrEqual(minimo);
  });
}
