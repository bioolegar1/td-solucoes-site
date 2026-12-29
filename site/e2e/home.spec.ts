import { expect, test } from '@playwright/test';
import {
  abrirNoTema,
  alvosMenoresQue44,
  temRolagemLateral,
  textosMenoresQue14,
  violacoesGraves,
} from './apoio/medidas';
import { contrasteSobreFoto } from './apoio/contraste-sobre-foto';

// Meta O1 do PRD: a página inteira a 390×844 com no máximo 6.500 px. Era 5.908 (7 telas); o usuário a
// subiu em 29/12/2026, primeiro para 6.000 e depois para 6.500, para caber o que pediu na página.
const META_PAGINA = 6500;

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
  // A faixa de números voltou corrigida (decisão do usuário): sem os números que contradiziam o site.
  for (const removido of ['3 frentes', '2 especialistas']) {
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

// Pedido do usuário ("muito contorno amarelo") e skill ui-ux-pro-max (Minimalism & Swiss: um só
// destaque): só o resultado do simulador tem contorno dourado.
for (const tema of ['light', 'dark'] as const) {
  test(`tema ${tema}: no máximo um card com contorno dourado na página inicial`, async ({
    page,
  }) => {
    await abrirNoTema(page, '/', tema);

    const dourados = await page.evaluate(() => {
      const ouro = getComputedStyle(document.documentElement)
        .getPropertyValue('--cor-borda-destaque')
        .trim();
      const sonda = document.createElement('div');
      sonda.style.color = ouro;
      document.body.append(sonda);
      const rgb = getComputedStyle(sonda).color;
      sonda.remove();
      // Botão escolhido (`aria-pressed`) mostra estado, e não é decoração: fica de fora.
      return [...document.querySelectorAll('main *')]
        .filter((el) => !el.matches('[aria-pressed="true"]'))
        .filter((el) => {
          const e = getComputedStyle(el);
          return ['Top', 'Right', 'Bottom', 'Left'].some(
            (lado) =>
              e.getPropertyValue(`border-${lado.toLowerCase()}-color`) === rgb &&
              parseFloat(e.getPropertyValue(`border-${lado.toLowerCase()}-width`)) > 0,
          );
        })
        .map((el) => el.className || el.tagName);
    });
    expect(dourados.length, JSON.stringify(dourados)).toBeLessThanOrEqual(1);
  });
}

// Cards do Desafio refeitos (pedido do usuário, com a skill ui-ux-pro-max).
test('cada dor tem ícone decorativo e leva, por clique, à página da frente que a resolve', async ({
  page,
}) => {
  await page.goto('/');
  const cards = page.locator('#desafio .dor');
  await expect(cards).toHaveCount(4);

  for (const card of await cards.all()) {
    await expect(card.locator('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(card.getByRole('link')).toHaveAttribute('href', /^\/servicos\//);
  }
  await cards.first().getByRole('link').click();
  await expect(page).toHaveURL(/\/servicos\/treinamentos-capacitacao$/);
});

test('a 1280 px, os 4 cards do Desafio têm a mesma altura e o pé alinhado', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');

  const medidas = await page.locator('#desafio .dor').evaluateAll((cards) =>
    cards.map((c) => ({
      altura: Math.round(c.getBoundingClientRect().height),
      pe: Math.round(c.querySelector('.dor__frente')!.getBoundingClientRect().bottom),
    })),
  );
  expect(new Set(medidas.map((m) => m.altura)).size).toBe(1);
  expect(new Set(medidas.map((m) => m.pe)).size).toBe(1);
});

test('no tablet e no PC, o selo da foto do topo tem o logo da TD ao lado do nome', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const selo = page.locator('#topo .foto__selo');

  await expect(selo.locator('app-logo svg')).toBeVisible();
  await expect(selo).toContainText('Thiago Braga');
  const logo = (await selo.locator('app-logo').boundingBox())!;
  const nome = (await selo.getByText('Thiago Braga').boundingBox())!;
  expect(logo.x + logo.width).toBeLessThanOrEqual(nome.x);
});

// Faixa de números do site antigo (`original/index.html:678-690`), corrigida pelo usuário:
// 4 frentes (o site lista 4), 100% sob medida e especialistas dedicados, sem quantidade nem "24/7".
test('a faixa de números fica logo acima de "Nossas soluções", com os 4 itens corrigidos', async ({
  page,
}) => {
  await page.goto('/');

  const antesDasSolucoes = await page.evaluate(() =>
    document
      .querySelector('#solucoes')!
      .previousElementSibling?.classList.contains('numeros-secao'),
  );
  expect(antesDasSolucoes).toBe(true);
  const itens = page.locator('.numeros__item');
  await expect(itens).toHaveCount(4);
  await expect(itens.nth(0)).toContainText('4');
  await expect(itens.nth(0)).toContainText('Frentes de gestão');
  // "24/7" confirmado pelo usuário (29/12/2026).
  await expect(itens.nth(1)).toContainText('24/7');
  await expect(itens.nth(1)).toContainText('Acompanhamento da operação');
  await expect(itens.nth(2)).toContainText('100%');
  await expect(itens.nth(2)).toContainText('Sob medida à frota');
  await expect(itens.nth(3)).toContainText('Especialistas dedicados');
  await expect(itens.nth(3)).not.toContainText(/\d/);
});

for (const tema of ['light', 'dark'] as const) {
  for (const largura of [390, 1440]) {
    test(`tema ${tema} a ${largura} px: "Nossas soluções" tem a foto do galpão e o texto com contraste`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: largura, height: 900 });
      await abrirNoTema(page, '/', tema);
      await page.locator('#solucoes').scrollIntoViewIfNeeded();
      await page.waitForLoadState('networkidle');

      const fundo = await page
        .locator('#solucoes')
        .evaluate((el) => getComputedStyle(el, '::before').backgroundImage);
      expect(fundo).toContain('log-warehouse.jpg');
      const medidas = await contrasteSobreFoto(
        page,
        page.locator('#solucoes app-section-header'),
        '#solucoes app-section-header',
      );
      for (const m of medidas) expect(m.minimo, m.texto).toBeGreaterThanOrEqual(m.exigido);
    });
  }
}

test('a formação de cada profissional aparece em etiquetas, e não em texto corrido', async ({
  page,
}) => {
  await page.goto('/');
  const etiquetas = page.locator('#equipe .pessoa__formacao li');
  await expect(etiquetas).toHaveCount(6);

  const estilo = await etiquetas.first().evaluate((e) => {
    const s = getComputedStyle(e);
    return {
      borda: parseFloat(s.borderTopWidth),
      raio: parseFloat(s.borderTopLeftRadius),
      fundo: s.backgroundColor,
    };
  });
  expect(estilo.borda).toBeGreaterThan(0);
  expect(estilo.raio).toBeGreaterThanOrEqual(8);
  expect(estilo.fundo).not.toBe('rgba(0, 0, 0, 0)');
});

for (const largura of [768, 1280]) {
  test(`a ${largura} px, os botões no pé dos cards do Desafio têm a mesma altura e o mesmo topo`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    const caixas = await page
      .locator('#desafio .dor__link')
      .evaluateAll((ls) =>
        ls.map((l) => l.getBoundingClientRect()).map((r) => ({ y: r.top, h: r.height })),
      );
    expect(caixas).toHaveLength(4);
    for (const c of caixas) expect(Math.abs(c.h - caixas[0].h)).toBeLessThanOrEqual(1);
    if (largura >= 1024)
      for (const c of caixas) expect(Math.abs(c.y - caixas[0].y)).toBeLessThanOrEqual(1);
  });
}

// Tipografia do site antigo (pedido do usuário): títulos de seção como `.htitle`
// (`original/index.html:140`), botões como `.btn` (`:59-61`) e slogan do rodapé como `.slog` (`:245`).
test('a tipografia segue o site antigo: títulos, botões e slogan', async ({ page }) => {
  await page.goto('/');
  const titulo = await page.locator('#desafio h2').evaluate((e) => {
    const s = getComputedStyle(e);
    return { fonte: s.fontFamily, peso: s.fontWeight, caixa: s.textTransform };
  });
  expect(titulo.fonte).toContain('Archivo');
  expect(titulo.peso).toBe('900');
  expect(titulo.caixa).toBe('uppercase');

  const botao = await page
    .locator('#topo .botao')
    .first()
    .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(botao).toBeGreaterThanOrEqual(15.5);

  const slogan = await page.locator('.rodape__slogan').evaluate((e) => {
    const s = getComputedStyle(e);
    return { fonte: s.fontFamily, estilo: s.fontStyle, peso: s.fontWeight };
  });
  expect(slogan.fonte).toContain('Archivo');
  expect(slogan.estilo).toBe('italic');
  expect(slogan.peso).toBe('700');
});

// Cards de "Nossas soluções" (pedido do usuário): o card inteiro é clicável; ao passar o mouse, cresce
// 20% e vira um degradê do amarelo forte ao amarelo claro, com o texto escuro para manter o contraste.
test.describe('cards de "Nossas soluções"', () => {
  const luminancia = (rgb: number[]) => {
    const c = rgb.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const contraste = (a: number[], b: number[]) => {
    const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const rgb = (s: string) => s.match(/\d+/g)!.slice(0, 3).map(Number);

  test('clicar em qualquer parte do card abre a página do serviço', async ({ page }) => {
    await page.goto('/');
    // Clica com o mouse no meio do resumo (fora do título): o link do card cobre essa área.
    const resumo = page.locator('#solucoes .servicos__resumo').first();
    await resumo.scrollIntoViewIfNeeded();
    const caixa = (await resumo.boundingBox())!;
    await page.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await expect(page).toHaveURL(/\/servicos\/[a-z-]+$/);
  });

  for (const tema of ['light', 'dark'] as const) {
    test(`tema ${tema}: no hover, o card cresce 20% e fica amarelo com texto em contraste`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await abrirNoTema(page, '/', tema);
      const card = page.locator('#solucoes app-card').first();
      await card.scrollIntoViewIfNeeded();
      await card.hover();

      await expect
        .poll(() => card.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a))
        .toBeCloseTo(1.2, 2);
      const fundo = await card.evaluate((e) => {
        const s = getComputedStyle(e, '::before');
        return { imagem: s.backgroundImage, opacidade: s.opacity };
      });
      await expect
        .poll(() => card.evaluate((e) => getComputedStyle(e, '::before').opacity))
        .toBe('1');
      const paradas = fundo.imagem.match(/rgb\([^)]+\)/g)!.map(rgb);
      expect(paradas).toHaveLength(2);
      expect(paradas[0]).toEqual([246, 181, 12]);
      expect(paradas[1]).toEqual([255, 212, 94]);

      await expect
        .poll(() => card.locator('.servicos__link').evaluate((e) => getComputedStyle(e).color))
        .toBe('rgb(6, 18, 39)');
      for (const sel of ['.servicos__link', '.servicos__resumo']) {
        const cor = rgb(await card.locator(sel).evaluate((e) => getComputedStyle(e).color));
        for (const p of paradas) expect(contraste(cor, p), sel).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test('com movimento reduzido, o card não cresce no hover', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const card = page.locator('#solucoes app-card').first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await page.waitForTimeout(400);
    expect(await card.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  });

  test('título e resumo dos cards ficaram maiores', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const titulo = await page
      .locator('#solucoes h3')
      .first()
      .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const resumo = await page
      .locator('#solucoes .servicos__resumo')
      .first()
      .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(titulo).toBeGreaterThanOrEqual(24);
    expect(resumo).toBeGreaterThanOrEqual(18);
  });
});

// Pedido do usuário: seções menos coladas (32 px no celular; 64 + 50 px no tablet; 80 + 50 px no
// desktop) e
// 50 px a mais entre o texto do topo e a faixa amarela.
for (const [largura, minimo] of [
  [390, 32],
  [768, 114],
  [1280, 130],
] as const) {
  test(`a ${largura} px, cada seção tem pelo menos ${minimo} px de respiro em cima e embaixo`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    const respiros = await page.locator('.secao-home').evaluateAll((ss) =>
      ss.map((s) => {
        const e = getComputedStyle(s);
        return Math.min(parseFloat(e.paddingTop), parseFloat(e.paddingBottom));
      }),
    );
    for (const r of respiros) expect(r).toBeGreaterThanOrEqual(minimo);
  });
}

test('a 1280 px, a faixa amarela fica pelo menos 114 px abaixo do texto do topo (50 px a mais)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const conteudo = (await page.locator('#topo .topo__conteudo').boundingBox())!;
  const faixa = (await page.locator('.faixa-secao').boundingBox())!;
  expect(faixa.y - (conteudo.y + conteudo.height)).toBeGreaterThanOrEqual(113);
});
