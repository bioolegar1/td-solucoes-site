import { defineConfig } from '@playwright/test';

const PORTA = 4300;

// Os testes rodam contra o build estático servido como na Vercel, não contra o `ng serve`:
// é o HTML pré-renderizado que o visitante e o buscador recebem. O servidor local também
// executa as funções de `api/`, como a Vercel faria.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORTA}`,
    channel: 'chrome',
  },
  webServer: {
    // Gera o build antes de servir, para o E2E nunca testar um `dist/` velho.
    command: 'npx ng build && node scripts/servidor-local.mjs',
    env: { PORTA: String(PORTA) },
    url: `http://127.0.0.1:${PORTA}`,
    reuseExistingServer: false,
  },
});
