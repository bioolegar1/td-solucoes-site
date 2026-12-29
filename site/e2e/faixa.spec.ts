import { expect, test } from '@playwright/test';
import { violacoesGraves } from './apoio/medidas';

// Pedido do usuário (29/12/2026): a faixa amarela e preta do site antigo volta
// (`original/index.html:598-603`), com botão de pausa (WCAG 2.2.2) e parada com "reduzir movimento".
const ITENS = [
  'Coletas & Entregas',
  'Controle de Frota',
  'CT-e & MDF-e',
  'Monitoramento de Viagens',
  'Desempenho Operacional',
  'Indicadores',
];

test('a faixa aparece logo depois do topo, com os 6 itens do site antigo, e se move', async ({
  page,
}) => {
  await page.goto('/');
  const faixa = page.locator('.faixa');

  await expect(faixa).toBeVisible();
  const depoisDoTopo = await page.evaluate(
    () =>
      document.querySelector('#topo')!.nextElementSibling?.classList.contains('faixa-secao') ??
      false,
  );
  expect(depoisDoTopo).toBe(true);
  for (const item of ITENS) await expect(faixa.getByText(item).first()).toBeAttached();
  const estado = await faixa
    .locator('.faixa__trilho')
    .evaluate((el) => el.getAnimations()[0]?.playState);
  expect(estado).toBe('running');
});

test('o botão pausa e retoma a faixa, e anuncia o estado', async ({ page }) => {
  await page.goto('/');
  const botao = page.getByRole('button', { name: 'Pausar a faixa' });
  const trilho = page.locator('.faixa__trilho');

  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await botao.click();
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  // Fora do mouse e do foco, só o botão segura a pausa.
  await page.mouse.move(0, 0);
  await botao.evaluate((b) => (b as HTMLElement).blur());
  expect(await trilho.evaluate((el) => el.getAnimations()[0]?.playState)).toBe('paused');

  await botao.click();
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  // Com o mouse ou o foco na faixa ela também fica parada; fora dela, volta a girar.
  await page.mouse.move(0, 0);
  await botao.evaluate((b) => (b as HTMLElement).blur());
  expect(await trilho.evaluate((el) => el.getAnimations()[0]?.playState)).toBe('running');
  const caixa = (await botao.boundingBox())!;
  expect(caixa.width).toBeGreaterThanOrEqual(44);
  expect(caixa.height).toBeGreaterThanOrEqual(44);
});

test('com "reduzir movimento", a faixa fica parada', async ({ browser }) => {
  const contexto = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await contexto.newPage();
  await page.goto('/');

  await expect
    .poll(() => page.locator('.faixa__trilho').evaluate((el) => el.getAnimations().length))
    .toBe(0);
  await contexto.close();
});

test('a faixa não tem violação grave no axe', async ({ page }) => {
  await page.goto('/');
  expect(await violacoesGraves(page)).toEqual([]);
});
