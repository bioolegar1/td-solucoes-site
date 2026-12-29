import { expect, test } from '@playwright/test';

// Garantias do servidor local (`scripts/servidor-local.mjs`), que imita a Vercel nos testes.

test('não serve arquivo fora do build (caminho com ..)', async ({ request }) => {
  // A raiz servida é `dist/td-site/browser`: três níveis acima fica o `package.json` do projeto.
  const resposta = await request.get('/%2e%2e%2f%2e%2e%2f%2e%2e%2fpackage.json');

  expect(resposta.status()).toBe(404);
});

test('URL com codificação inválida devolve 400, sem derrubar o servidor', async ({ request }) => {
  const resposta = await request.get('/%E0%A4%A');

  expect(resposta.status()).toBe(400);
});

test('método sem handler exportado devolve 405', async ({ request }) => {
  const resposta = await request.get('/api/contato');

  expect(resposta.status()).toBe(405);
});

test('URL com .html redireciona para a URL limpa, como o cleanUrls da Vercel', async ({
  request,
}) => {
  const resposta = await request.get('/index.html', { maxRedirects: 0 });

  expect(resposta.status()).toBe(308);
  expect(resposta.headers()['location']).toBe('/');
});
