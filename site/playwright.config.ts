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
    command: 'npm run build && node scripts/servidor-local.mjs',
    // Sem `RESEND_API_KEY`: nenhum teste envia e-mail de verdade. O formulário (7.0) usa uma API falsa.
    env: { PORTA: String(PORTA), ORIGENS_PERMITIDAS: `http://127.0.0.1:${PORTA}` },
    url: `http://127.0.0.1:${PORTA}`,
    reuseExistingServer: false,
  },
});
