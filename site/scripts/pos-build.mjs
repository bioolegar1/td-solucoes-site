// Depois do `ng build`: copia a página 404 pré-renderizada (`/404/index.html`) para `404.html` na raiz
// do build. A Vercel e o servidor local servem esse arquivo, com status 404, a qualquer endereço que
// não exista.
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = 'dist/td-site/browser';
const origem = join(RAIZ, '404', 'index.html');
if (!existsSync(origem)) {
  console.error(`pos-build: ${origem} não existe; a rota "404" foi pré-renderizada?`);
  process.exit(1);
}
copyFileSync(origem, join(RAIZ, '404.html'));
console.log('pos-build: 404.html gerado');
