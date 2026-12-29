import { expect, test, type Page } from '@playwright/test';
import { razaoDeContraste } from './apoio/contraste';

// Guarda o `data-theme` do <html> no instante do DOMContentLoaded, antes do Angular rodar:
// é o que prova que a primeira pintura já sai no tema certo.
async function temaNoPrimeiroQuadro(page: Page): Promise<string | null> {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      (window as unknown as { temaInicial: string | null }).temaInicial =
        document.documentElement.getAttribute('data-theme');
    });
  });
  await page.goto('/');
  return page.evaluate(() => (window as unknown as { temaInicial: string | null }).temaInicial);
}

for (const [esquema, esperado] of [
  ['dark', 'dark'],
  ['light', 'light'],
] as const) {
  test(`sistema em ${esquema}: o primeiro quadro já sai com data-theme="${esperado}"`, async ({
    browser,
  }) => {
    const contexto = await browser.newContext({ colorScheme: esquema });
    const page = await contexto.newPage();

    expect(await temaNoPrimeiroQuadro(page)).toBe(esperado);
    await contexto.close();
  });
}

// Rede lenta: a folha de estilos completa chega 1,5 s depois. O primeiro quadro pintado precisa
// já ter o fundo do tema escuro. O `requestAnimationFrame` roda logo antes da primeira pintura.
test('com a folha de estilos atrasada, o primeiro quadro pintado já tem o fundo escuro', async ({
  browser,
}) => {
  const contexto = await browser.newContext({ colorScheme: 'dark' });
  const page = await contexto.newPage();
  await page.route('**/styles-*.css', async (rota) => {
    await new Promise((fim) => setTimeout(fim, 1500));
    await rota.continue();
  });
  await page.addInitScript(() => {
    requestAnimationFrame(() => {
      (window as unknown as { fundoInicial: string }).fundoInicial = getComputedStyle(
        document.body,
      ).backgroundColor;
    });
  });
  await page.goto('/');

  await expect
    .poll(() => page.evaluate(() => (window as unknown as { fundoInicial?: string }).fundoInicial))
    .toBe('rgb(4, 12, 24)');
  await contexto.close();
});

test('a escolha manual prevalece sobre o sistema depois de recarregar', async ({ browser }) => {
  const contexto = await browser.newContext({ colorScheme: 'light' });
  const page = await contexto.newPage();
  await page.goto('/');

  const botao = page.getByRole('button', { name: 'Tema escuro' });
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await botao.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  expect(await temaNoPrimeiroQuadro(page)).toBe('dark');
  await expect(page.getByRole('button', { name: 'Tema escuro' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await contexto.close();
});

test('antes do Angular carregar, o ícone do botão já segue o tema aplicado', async ({
  browser,
}) => {
  const contexto = await browser.newContext({ colorScheme: 'dark' });
  const page = await contexto.newPage();
  // Sem o bundle do Angular, só o HTML pré-renderizado e o script inline do index.html valem.
  await page.route('**/main-*.js', (rota) => rota.abort());
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.tema__icone--sol')).toBeVisible();
  await expect(page.locator('.tema__icone--lua')).toBeHidden();
  await contexto.close();
});

test('o botão de tema tem alvo de pelo menos 44×44 px', async ({ page }) => {
  await page.goto('/');

  const caixa = await page.getByRole('button', { name: 'Tema escuro' }).boundingBox();

  expect(caixa?.width).toBeGreaterThanOrEqual(44);
  expect(caixa?.height).toBeGreaterThanOrEqual(44);
});

test('com "reduzir movimento", nenhuma animação fica rodando', async ({ browser }) => {
  const contexto = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await contexto.newPage();
  await page.goto('/');

  // Uma animação infinita de propósito: só a regra global de movimento reduzido a encerra.
  await page.addStyleTag({
    content: `@keyframes giro { to { transform: rotate(360deg); } }
      .teste-animacao { animation: giro 1s linear infinite; transition: opacity 2s; }`,
  });
  await page.evaluate(() => {
    const el = document.createElement('div');
    el.className = 'teste-animacao';
    el.textContent = 'animação de teste';
    document.body.append(el);
  });
  // Com a regra, a animação dura 0,01 ms e some em poucos quadros; sem ela, é infinita e o teste
  // estoura o prazo. Uma espera fixa perdia a corrida com a máquina carregada.
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().length), { timeout: 2000 })
    .toBe(0);
  await contexto.close();
});

// Pares de token que viram texto (mínimo 4,5:1) ou contorno com significado (mínimo 3:1).
const PARES: [frente: string, fundo: string, minimo: number][] = [
  ['--cor-texto', '--cor-fundo', 4.5],
  ['--cor-texto', '--cor-fundo-alt', 4.5],
  ['--cor-texto', '--cor-superficie', 4.5],
  ['--cor-texto-suave', '--cor-fundo', 4.5],
  ['--cor-texto-suave', '--cor-fundo-alt', 4.5],
  ['--cor-texto-suave', '--cor-superficie', 4.5],
  ['--cor-destaque-texto', '--cor-fundo', 4.5],
  ['--cor-destaque-texto', '--cor-superficie', 4.5],
  ['--cor-destaque-texto', '--cor-fundo-alt', 4.5],
  ['--cor-sobre-destaque', '--cor-destaque', 4.5],
  ['--cor-sobre-whatsapp', '--cor-whatsapp', 4.5],
  ['--cor-borda-forte', '--cor-fundo', 3],
  ['--cor-borda-forte', '--cor-superficie', 3],
  ['--cor-borda-forte', '--cor-fundo-alt', 3],
  ['--cor-borda-destaque', '--cor-superficie', 3],
  ['--cor-borda-destaque', '--cor-fundo', 3],
  ['--cor-erro', '--cor-superficie', 4.5],
  ['--cor-erro', '--cor-fundo', 4.5],
  ['--cor-foco', '--cor-fundo', 3],
  ['--cor-foco', '--cor-superficie', 3],
  ['--cor-foco', '--cor-fundo-alt', 3],
];

for (const tema of ['light', 'dark'] as const) {
  test(`contraste dos tokens no tema ${tema}`, async ({ page }, testInfo) => {
    await page.addInitScript((t) => localStorage.setItem('td-theme', t), tema);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', tema);

    const medidas = await page.evaluate((pares) => {
      const estilo = getComputedStyle(document.documentElement);
      return pares.map(([frente, fundo]) => [
        estilo.getPropertyValue(frente).trim(),
        estilo.getPropertyValue(fundo).trim(),
      ]);
    }, PARES);

    const linhas = PARES.map(([frente, fundo, minimo], i) => {
      const [corFrente, corFundo] = medidas[i];
      expect(corFrente, `${frente} definido`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(corFundo, `${fundo} definido`).toMatch(/^#[0-9a-f]{6}$/i);
      const razao = razaoDeContraste(corFrente, corFundo);
      return { frente, fundo, corFrente, corFundo, razao: Number(razao.toFixed(2)), minimo };
    });
    await testInfo.attach(`contraste-${tema}`, {
      body: JSON.stringify(linhas, null, 2),
      contentType: 'application/json',
    });
    console.log(`contraste ${tema}\n` + linhas.map((l) => JSON.stringify(l)).join('\n'));

    for (const l of linhas) {
      expect(l.razao, `${l.frente} sobre ${l.fundo} (${tema})`).toBeGreaterThanOrEqual(l.minimo);
    }
  });
}
