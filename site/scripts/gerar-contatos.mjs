// Gera `src/app/conteudo/contatos-equipe.gerado.ts` com o WhatsApp de cada profissional, lido das
// variáveis de ambiente (na Vercel) ou de `site/.env.local` (na máquina). Os dois arquivos ficam fora do
// git, para os números não irem para o repositório. Sem número, o card da pessoa fica sem o botão.
//
// Variáveis: WHATSAPP_THIAGO e WHATSAPP_DANIELA, só dígitos com país e DDD (ex.: 5567999999999).
// Atenção: o número ainda aparece no HTML publicado, no link `wa.me/<número>` que abre a conversa.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { enderecoDoSite } from './endereco-site.mjs';

const PESSOAS = { thiago: 'WHATSAPP_THIAGO', daniela: 'WHATSAPP_DANIELA' };
const DESTINO = 'src/app/conteudo/contatos-equipe.gerado.ts';

function lerEnvLocal() {
  if (!existsSync('.env.local')) return {};
  const valores = {};
  for (const linha of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m) valores[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return valores;
}

const local = lerEnvLocal();
const contatos = {};
for (const [id, variavel] of Object.entries(PESSOAS)) {
  const bruto = process.env[variavel] ?? local[variavel] ?? '';
  const numero = bruto.replace(/\D/g, '');
  if (!numero) continue;
  // Celular ou fixo do Brasil: 55 + DDD (2) + 8 ou 9 dígitos.
  if (!/^55\d{10,11}$/.test(numero)) {
    console.error(`gerar-contatos: ${variavel} inválido (use 55 + DDD + número, só dígitos).`);
    process.exit(1);
  }
  contatos[id] = numero;
}

writeFileSync(
  DESTINO,
  '// Arquivo gerado por `scripts/gerar-contatos.mjs`. Não edite e não versione.\n' +
    `export const CONTATOS_EQUIPE: Readonly<Record<string, string>> = ${JSON.stringify(contatos)};\n`,
);
console.log(`gerar-contatos: ${Object.keys(contatos).length} número(s) de WhatsApp da equipe`);

// Também gera o endereço base do site publicado (`scripts/endereco-site.mjs`), lido das mesmas fontes.
writeFileSync(
  'src/app/conteudo/site.gerado.ts',
  '// Arquivo gerado por `scripts/gerar-contatos.mjs`. Não edite e não versione.\n' +
    `export const SITE_URL = ${JSON.stringify(enderecoDoSite({ ...local, ...process.env }))};\n`,
);
