import { expect, test } from '@playwright/test';

test('a página inicial abre no build estático e tem título', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/.+/);
});

test('o HTML servido já vem pré-renderizado, sem depender de JavaScript', async ({ request }) => {
  const resposta = await request.get('/');
  const html = await resposta.text();

  expect(resposta.status()).toBe(200);
  // O componente raiz só tem este texto se o Angular o renderizou no build.
  expect(html).toContain('Hello, td-site');
});
