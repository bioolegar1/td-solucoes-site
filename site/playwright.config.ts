import { defineConfig } from '@playwright/test';

const PORTA = 4300;

// Os testes rodam contra o build estático servido como na Vercel, não contra o `ng serve`:
// é o HTML pré-renderizado que o visitante e o buscador recebem.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORTA}`,
    channel: 'chrome',
  },
  webServer: {
    command: `npx http-server dist/td-site/browser -p ${PORTA} -a 127.0.0.1 -s -c-1`,
    url: `http://127.0.0.1:${PORTA}`,
    reuseExistingServer: false,
  },
});
