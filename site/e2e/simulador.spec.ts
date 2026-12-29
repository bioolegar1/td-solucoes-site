import { expect, test } from '@playwright/test';
import {
  abrirNoTema,
  alvosMenoresQue44,
  textosMenoresQue14,
  violacoesGraves,
} from './apoio/medidas';

test('as setas do teclado mudam o controle e o resultado', async ({ page }) => {
  await page.goto('/');
  const frota = page.getByLabel('Veículos na frota');
  const economia = page.locator('.simulador__economia');
  await expect(economia).toHaveText('R$ 4.097 – R$ 7.416');

  await frota.focus();
  await page.keyboard.press('ArrowRight');

  await expect(frota).toHaveValue('13');
  await expect(frota).toHaveAttribute('aria-valuetext', '13 veículos');
  await expect(economia).not.toHaveText('R$ 4.097 – R$ 7.416');
});

test('os botões de organização funcionam pelo teclado', async ({ page }) => {
  await page.goto('/');
  const boa = page.getByRole('button', { name: 'Boa' });

  await boa.focus();
  await page.keyboard.press('Enter');

  await expect(boa).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.simulador__economia')).toHaveText('R$ 2.497 – R$ 5.016');
});

test('o link do WhatsApp sai com o resumo da simulação no HTML pré-renderizado', async ({
  request,
}) => {
  const html = await (await request.get('/')).text();
  const href =
    html.match(/class="[^"]*simulador__cta[^"]*"[^>]*href="([^"]+)"/)?.[1] ??
    html.match(/href="([^"]+)"[^>]*class="[^"]*simulador__cta/)?.[1];

  expect(href).toBeTruthy();
  const texto = new URL(href!.replace(/&amp;/g, '&')).searchParams.get('text');
  expect(texto).toContain('A projeção apontou economia de R$ 4.097 a R$ 7.416 por mês.');
  // RF6.3: o texto exibido também já sai calculado no HTML estático, sem esperar o JavaScript.
  expect(html).toMatch(/simulador__economia[^>]*>\s*R\$ 4\.097 – R\$ 7\.416\s*</);
  expect(html).toMatch(/simulador__horas[^>]*>\s*29h\s*</);
});

for (const tema of ['light', 'dark'] as const) {
  for (const largura of [320, 390]) {
    test(`tema ${tema} a ${largura} px: alvos ≥ 44 px, texto ≥ 14 px e axe sem violação grave`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: largura, height: 844 });
      await abrirNoTema(page, '/', tema);
      await page.locator('#simulador').scrollIntoViewIfNeeded();

      // A medida vale para a página toda, que agora inclui o simulador.
      expect(await alvosMenoresQue44(page)).toEqual([]);
      expect(await textosMenoresQue14(page)).toEqual([]);
      expect(await violacoesGraves(page)).toEqual([]);
    });
  }
}

test('a 320 px, o botão "Quero essa projeção na prática" tem no máximo 2 linhas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  const botao = page.locator('.simulador__cta');

  const linhas = await botao.evaluate((el) => {
    const estilo = getComputedStyle(el);
    const altura = el.getBoundingClientRect().height;
    const espaco = parseFloat(estilo.paddingTop) + parseFloat(estilo.paddingBottom);
    return Math.round((altura - espaco) / parseFloat(estilo.lineHeight));
  });

  expect(linhas).toBeLessThanOrEqual(2);
});

test('cada controle tem área de toque de pelo menos 44 px de altura', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const alturas = await page
    .locator('#simulador input[type=range]')
    .evaluateAll((faixas) => faixas.map((f) => f.getBoundingClientRect().height));

  expect(alturas).toHaveLength(4);
  for (const h of alturas) expect(h).toBeGreaterThanOrEqual(44);
});

for (const largura of [1024, 1440]) {
  test(`a ${largura} px, os dois cards do simulador têm a mesma altura`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');

    const alturas = await page
      .locator('#simulador app-card')
      .evaluateAll((cards) => cards.map((c) => Math.round(c.getBoundingClientRect().height)));
    expect(alturas).toHaveLength(2);
    expect(Math.abs(alturas[0] - alturas[1])).toBeLessThanOrEqual(1);
  });
}

test('o resultado mostra o nível de organização com as duas barras, hoje e com a TD', async ({
  page,
}) => {
  await page.goto('/');
  const barras = page.locator('#simulador .nivel__barra');

  await expect(barras).toHaveCount(2);
  const larguras = await page
    .locator('#simulador .nivel__preenchimento')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).style.width));
  expect(larguras).toEqual(['55%', '94%']);
  await expect(page.locator('#simulador .nivel')).toContainText('Hoje');
  await expect(page.locator('#simulador .nivel')).toContainText('Com a TD');
});

// Pedido do usuário: no celular, controles e resultado cabem juntos numa tela, para ver o valor mudar
// enquanto arrasta, sem rolar.
test('a 390×844, os controles e o resultado do simulador cabem juntos numa tela', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const entrada = (await page.locator('.simulador__entrada').boundingBox())!;
  const resultado = (await page.locator('.simulador__resultado').boundingBox())!;
  expect(resultado.y + resultado.height - entrada.y).toBeLessThanOrEqual(844);
});
