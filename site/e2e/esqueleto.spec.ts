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
  expect(html).toMatch(/<h1[^>]*>\s*Mais eficiência, menos custos/);
});

test('o site e a função respondem juntos no mesmo servidor', async ({ request }) => {
  const resposta = await request.post('/api/contato', { data: {} });

  expect(resposta.status()).toBe(200);
  expect(await resposta.json()).toEqual({ ok: true });
});
