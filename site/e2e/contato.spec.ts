import { expect, test, type Page } from '@playwright/test';
import {
  abrirNoTema,
  alvosMenoresQue44,
  textosMenoresQue14,
  violacoesGraves,
} from './apoio/medidas';

// API falsa: nenhum teste chama o Resend. Conta as requisições e responde com o status pedido.
async function apiFalsa(page: Page, status: number, atrasoMs = 0) {
  const pedidos: unknown[] = [];
  await page.route('**/api/contato', async (rota) => {
    pedidos.push(rota.request().postDataJSON());
    if (atrasoMs) await new Promise((fim) => setTimeout(fim, atrasoMs));
    await rota.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(status === 200 ? { ok: true } : { erro: 'x' }),
    });
  });
  return pedidos;
}

async function preencher(page: Page) {
  const form = page.locator('#contato form');
  await form.getByLabel('Nome').fill('Ana Souza');
  await form.getByLabel('E-mail').fill('ana@exemplo.com');
  await form.getByLabel('Assunto').selectOption({ label: 'Gestão documental (CT-e / MDF-e)' });
  await form.getByLabel('Mensagem').fill('Quero entender como organizar o CT-e da frota.');
}

const status = (page: Page) => page.locator('#contato [role=status]');

for (const [codigo, texto, temWhatsapp] of [
  [200, 'Mensagem enviada!', false],
  [400, 'Não conseguimos validar os dados', true],
  [429, 'Muitos envios agora.', true],
  [500, 'Não deu para enviar agora.', true],
] as const) {
  test(`API respondendo ${codigo}: mostra "${texto}"`, async ({ page }) => {
    const pedidos = await apiFalsa(page, codigo);
    await page.goto('/');
    await preencher(page);

    await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).click();

    await expect(status(page)).toContainText(texto);
    await expect(status(page).getByRole('link', { name: /WhatsApp/ })).toHaveCount(
      temWhatsapp ? 1 : 0,
    );
    expect(pedidos).toHaveLength(1);
    expect(pedidos[0]).toMatchObject({
      nome: 'Ana Souza',
      email: 'ana@exemplo.com',
      assunto: 'documental',
      website: '',
    });
  });
}

test('clique duplo no botão gera uma requisição só', async ({ page }) => {
  const pedidos = await apiFalsa(page, 200, 500);
  await page.goto('/');
  await preencher(page);

  await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).dblclick();

  await expect(page.locator('#contato').getByRole('button', { name: 'Enviando…' })).toBeDisabled();
  await expect(status(page)).toContainText('Mensagem enviada!');
  expect(pedidos).toHaveLength(1);
});

test('dá para preencher e enviar só pelo teclado', async ({ page }) => {
  const pedidos = await apiFalsa(page, 200);
  await page.goto('/');
  const form = page.locator('#contato form');

  await form.getByLabel('Nome').focus();
  await page.keyboard.type('Ana Souza');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Transportes Exemplo');
  await page.keyboard.press('Tab');
  await page.keyboard.type('ana@exemplo.com');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Mensagem escrita só pelo teclado.');
  await page.keyboard.press('Tab');
  await expect(form.getByRole('button', { name: 'Enviar mensagem' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(status(page)).toContainText('Mensagem enviada!');
  expect(pedidos).toHaveLength(1);
});

test('enviar vazio não chama a API e leva o foco ao primeiro campo com erro', async ({ page }) => {
  const pedidos = await apiFalsa(page, 200);
  await page.goto('/');

  await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).click();

  await expect(page.locator('#contato-nome')).toBeFocused();
  await expect(page.locator('#contato-nome')).toHaveAccessibleDescription('Informe seu nome.');
  expect(pedidos).toHaveLength(0);
});

test('o link da política de privacidade fica junto do envio e leva à página', async ({ page }) => {
  await page.goto('/');
  await page.locator('#contato').getByRole('link', { name: 'Política de privacidade' }).click();

  await expect(page).toHaveURL(/\/politica-de-privacidade$/);
});

for (const tema of ['light', 'dark'] as const) {
  test(`tema ${tema} a 320 px: campos com 44 px e texto ≥ 16 px, alvos ≥ 44 px, axe sem violação grave`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await abrirNoTema(page, '/', tema);
    // Mostra os erros, para medi-los também.
    await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).click();

    const campos = await page
      .locator('#contato input:not([name=website]), #contato select, #contato textarea')
      .evaluateAll((els) =>
        els.map((e) => ({
          h: e.getBoundingClientRect().height,
          fonte: parseFloat(getComputedStyle(e).fontSize),
        })),
      );
    expect(campos).toHaveLength(6);
    for (const c of campos) {
      expect(c.h).toBeGreaterThanOrEqual(44);
      expect(c.fonte).toBeGreaterThanOrEqual(16);
    }
    expect(await alvosMenoresQue44(page)).toEqual([]);
    expect(await textosMenoresQue14(page)).toEqual([]);
    expect(await violacoesGraves(page)).toEqual([]);
  });
}

for (const tema of ['light', 'dark'] as const) {
  for (const codigo of [400, 429, 500]) {
    test(`tema ${tema}, com o resultado da resposta ${codigo} na tela: alvos ≥ 44 px e axe sem violação grave`, async ({
      page,
    }) => {
      await apiFalsa(page, codigo);
      await page.setViewportSize({ width: 320, height: 844 });
      await abrirNoTema(page, '/', tema);
      await preencher(page);
      await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).click();
      await expect(status(page).getByRole('link', { name: /WhatsApp/ })).toBeVisible();

      expect(await alvosMenoresQue44(page)).toEqual([]);
      expect(await violacoesGraves(page)).toEqual([]);
    });
  }
}

test('no navegador, decorridoMs conta desde que a seção apareceu (ramo do IntersectionObserver)', async ({
  page,
}) => {
  const pedidos = await apiFalsa(page, 200);
  await page.goto('/');
  await page.locator('#contato').scrollIntoViewIfNeeded();
  // Mais que os 3 s da armadilha: com o início marcado, o envio não pode cair nela.
  await page.waitForTimeout(3_200);
  await preencher(page);

  await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).click();

  await expect(status(page)).toContainText('Mensagem enviada!');
  const { decorridoMs } = pedidos[0] as { decorridoMs: number };
  expect(decorridoMs).toBeGreaterThanOrEqual(3_000);
  expect(decorridoMs).toBeLessThan(60_000);
});

test('ao lado do formulário, o WhatsApp da TD aparece com o número, para quem prefere chamar direto', async ({
  page,
}) => {
  await page.goto('/');
  const link = page.locator('#contato .contato__intro').getByRole('link', { name: /WhatsApp/ });

  await expect(link).toBeVisible();
  await expect(link).toContainText('(67) 99203-9037');
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/5567992039037\?text=/);
  await expect(link).toHaveAttribute('target', '_blank');
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

for (const largura of [1024, 1440]) {
  test(`a ${largura} px, com erro num campo, as caixas da mesma linha continuam alinhadas`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    // Só o nome vazio: o erro aparece embaixo dele e não embaixo da empresa.
    await page.locator('#contato-email').fill('ana@exemplo.com');
    await page.locator('#contato-mensagem').fill('Mensagem com mais de dez letras.');
    await page.locator('#contato').getByRole('button', { name: 'Enviar mensagem' }).click();
    await expect(page.locator('#contato-nome-erro')).toBeVisible();

    const topo = (id: string) =>
      page.locator(`#${id}`).evaluate((e) => Math.round(e.getBoundingClientRect().top));
    expect(await topo('contato-empresa')).toBe(await topo('contato-nome'));
    expect(await topo('contato-telefone')).toBe(await topo('contato-email'));
  });
}

// Foco das caixas de texto como no site antigo (`original/index.html:366`, `:474-476`), a pedido do
// usuário: sem o contorno grosso afastado; borda de 1 px dourada, fundo mais claro e um halo suave.
for (const tema of ['light', 'dark'] as const) {
  test(`tema ${tema}: a caixa de texto em foco tem borda dourada fina, sem contorno grosso`, async ({
    page,
  }) => {
    await abrirNoTema(page, '/', tema);
    const campo = page.locator('#contato-nome');
    const antes = await campo.evaluate((e) => getComputedStyle(e).backgroundColor);

    await campo.focus();
    // A borda muda com uma transição curta: espera chegar ao dourado.
    const ouro = await page.evaluate(() => {
      const sonda = document.createElement('div');
      sonda.style.color = getComputedStyle(document.documentElement)
        .getPropertyValue('--cor-borda-destaque')
        .trim();
      document.body.append(sonda);
      const rgb = getComputedStyle(sonda).color;
      sonda.remove();
      return rgb;
    });
    await expect.poll(() => campo.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(ouro);
    const estilo = await campo.evaluate((e) => {
      const s = getComputedStyle(e);
      const ouro = getComputedStyle(document.documentElement)
        .getPropertyValue('--cor-borda-destaque')
        .trim();
      const sonda = document.createElement('div');
      sonda.style.color = ouro;
      document.body.append(sonda);
      const rgb = getComputedStyle(sonda).color;
      sonda.remove();
      return {
        contorno: s.outlineStyle,
        borda: s.borderTopColor,
        largura: s.borderTopWidth,
        halo: s.boxShadow,
        fundo: s.backgroundColor,
        ouro: rgb,
      };
    });
    expect(estilo.contorno).toBe('none');
    expect(estilo.borda).toBe(estilo.ouro);
    expect(estilo.largura).toBe('1px');
    expect(estilo.halo).not.toBe('none');
    expect(estilo.fundo).not.toBe(antes);
  });
}

for (const largura of [390, 1280]) {
  test(`a ${largura} px, o botão de enviar ocupa a largura do formulário e a política fica embaixo`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto('/');
    const form = (await page.locator('#contato form').boundingBox())!;
    const botao = (await page
      .locator('#contato')
      .getByRole('button', { name: 'Enviar mensagem' })
      .boundingBox())!;
    const politica = (await page
      .locator('#contato')
      .getByRole('link', { name: 'Política de privacidade' })
      .boundingBox())!;

    expect(botao.width).toBeGreaterThanOrEqual(form.width - 2);
    expect(politica.y).toBeGreaterThanOrEqual(botao.y + botao.height);
  });
}

// Botões do WhatsApp (pedido do usuário, nos cards da equipe): no hover, degradê do verde ao verde
// claro, 5% maior e com sombra. Medido no botão do contato, que usa a mesma classe dos cards.
for (const tema of ['light', 'dark'] as const) {
  test(`tema ${tema}: no hover, o botão do WhatsApp ganha degradê, cresce 5% e tem sombra`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await abrirNoTema(page, '/', tema);
    const botao = page.locator('#contato a.botao--whatsapp').first();
    await botao.scrollIntoViewIfNeeded();
    const antes = await botao.evaluate((e) => getComputedStyle(e).backgroundPosition);

    await botao.hover();
    await expect
      .poll(() => botao.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a))
      .toBeCloseTo(1.05, 2);
    const estilo = await botao.evaluate((e) => {
      const s = getComputedStyle(e);
      return { imagem: s.backgroundImage, posicao: s.backgroundPosition, sombra: s.boxShadow };
    });
    expect(estilo.imagem).toContain('linear-gradient');
    expect(estilo.posicao).not.toBe(antes);
    expect(estilo.sombra).not.toBe('none');
  });
}

test('com movimento reduzido, o botão do WhatsApp não cresce no hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const botao = page.locator('#contato a.botao--whatsapp').first();
  await botao.scrollIntoViewIfNeeded();
  await botao.hover();
  await page.waitForTimeout(400);
  expect(await botao.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
});
