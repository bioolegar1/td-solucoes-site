import { expect, test } from '@playwright/test';

// Decisão do usuário (29/12/2026): buscadores (Google, Bing) continuam indexando o site; robôs que
// coletam conteúdo para IA ficam bloqueados. O robots.txt só vale para quem o respeita.
const ROBOS_DE_IA = [
  'GPTBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'PerplexityBot',
  'Bytespider',
  'meta-externalagent',
];

test('o robots.txt libera os buscadores e bloqueia os robôs de IA', async ({ request }) => {
  const resposta = await request.get('/robots.txt');
  expect(resposta.status()).toBe(200);
  expect(resposta.headers()['content-type']).toContain('text/plain');
  const texto = (await resposta.text()).replace(/\r\n/g, '\n');

  // Grupos separados por linha em branco: cada um com seus User-agent e regras.
  const grupos = texto
    .split(/\n\s*\n/)
    .map((g) => g.split('\n').filter((l) => l.trim() && !l.startsWith('#')))
    .filter((g) => g.length > 0);
  const regrasDe = (robo: string) =>
    grupos.find((g) => g.some((l) => l.toLowerCase() === `user-agent: ${robo.toLowerCase()}`)) ??
    [];

  expect(regrasDe('*')).toContain('Allow: /');
  expect(regrasDe('*')).not.toContain('Disallow: /');
  for (const robo of ROBOS_DE_IA) expect(regrasDe(robo), robo).toContain('Disallow: /');
});
