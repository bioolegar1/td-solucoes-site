// Servidor local que imita a Vercel: serve o build estático com URLs limpas e encaminha
// `/api/<nome>` para a função em `api/<nome>.ts`, chamando o handler exportado pelo método HTTP.
// Uso: `npm run build && npm run serve:local` (porta em PORTA, padrão 4300).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ_SITE = resolve('dist/td-site/browser');
const RAIZ_API = resolve('api');
const PORTA = Number(process.env.PORTA ?? 4300);
const HOST = '127.0.0.1';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// Junta o caminho pedido à raiz e recusa qualquer coisa que saia dela (`..`, caminho absoluto).
function dentroDe(raiz, caminho) {
  const alvo = resolve(join(raiz, caminho));
  return alvo === raiz || alvo.startsWith(raiz + sep) ? alvo : null;
}

async function arquivo(caminho) {
  try {
    return (await stat(caminho)).isFile() ? caminho : null;
  } catch {
    return null;
  }
}

// Mesma ordem do `cleanUrls` da Vercel: arquivo exato, depois `<rota>.html`, depois `<rota>/index.html`.
async function acharEstatico(caminhoDecodificado) {
  const base = dentroDe(RAIZ_SITE, caminhoDecodificado);
  if (!base) return null;
  return (
    (await arquivo(base)) ??
    (await arquivo(base + '.html')) ??
    (await arquivo(join(base, 'index.html')))
  );
}

// Com `cleanUrls`, a Vercel redireciona `/x.html` para `/x` e `/x/index.html` para `/x` (308).
function urlLimpa(pathname) {
  if (!pathname.endsWith('.html')) return null;
  const semExtensao = pathname.slice(0, -'.html'.length);
  const semIndex = semExtensao.endsWith('/index')
    ? semExtensao.slice(0, -'/index'.length)
    : semExtensao;
  return semIndex === '' ? '/' : semIndex;
}

async function servirEstatico(url, res) {
  const destino = urlLimpa(url.pathname);
  if (destino) {
    res.writeHead(308, { location: destino + url.search }).end();
    return;
  }
  let caminhoDecodificado;
  try {
    caminhoDecodificado = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, { 'content-type': TIPOS['.txt'] }).end('URL inválida');
    return;
  }
  const encontrado = await acharEstatico(caminhoDecodificado);
  const pagina404 = encontrado ? null : await arquivo(join(RAIZ_SITE, '404.html'));
  const caminho = encontrado ?? pagina404;
  if (!caminho) {
    res.writeHead(404, { 'content-type': TIPOS['.txt'] }).end('Não encontrado');
    return;
  }
  const tipo = TIPOS[extname(caminho).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(encontrado ? 200 : 404, { 'content-type': tipo }).end(await readFile(caminho));
}

// Limite de corpo das funções da Vercel (4,5 MB). Acima dele, devolve null e a resposta é 413.
const LIMITE_CORPO = 4.5 * 1024 * 1024;

async function lerCorpo(req) {
  const partes = [];
  let tamanho = 0;
  for await (const parte of req) {
    tamanho += parte.length;
    if (tamanho > LIMITE_CORPO) return null;
    partes.push(parte);
  }
  return Buffer.concat(partes);
}

async function servirFuncao(nome, req, res, url) {
  const modulo = dentroDe(RAIZ_API, nome + '.ts');
  // Arquivos e pastas com `_` (como `_lib`) não são funções, igual à Vercel.
  if (!modulo || nome.startsWith('_') || !(await arquivo(modulo))) {
    res.writeHead(404, { 'content-type': TIPOS['.txt'] }).end('Função não encontrada');
    return;
  }
  const handlers = await import(pathToFileURL(modulo).href);
  const handler = handlers[req.method ?? 'GET'];
  if (typeof handler !== 'function') {
    res.writeHead(405, { 'content-type': TIPOS['.txt'] }).end('Método não permitido');
    return;
  }

  const corpo = req.method === 'GET' || req.method === 'HEAD' ? undefined : await lerCorpo(req);
  if (corpo === null) {
    res.writeHead(413, { 'content-type': TIPOS['.txt'] }).end('Corpo grande demais');
    return;
  }
  const headers = new Headers();
  for (const [chave, valor] of Object.entries(req.headers)) {
    if (valor !== undefined) headers.set(chave, Array.isArray(valor) ? valor.join(', ') : valor);
  }
  const resposta = await handler(new Request(url, { method: req.method, headers, body: corpo }));
  // `set-cookie` vai separado: `Object.fromEntries` juntaria vários cookies num só cabeçalho.
  for (const [chave, valor] of resposta.headers) {
    if (chave !== 'set-cookie') res.setHeader(chave, valor);
  }
  const cookies = resposta.headers.getSetCookie();
  if (cookies.length > 0) res.setHeader('set-cookie', cookies);
  res.writeHead(resposta.status);
  res.end(Buffer.from(await resposta.arrayBuffer()));
}

const servidor = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${HOST}:${PORTA}`);
    const funcao = url.pathname.match(/^\/api\/([\w-]+)\/?$/);
    if (funcao) await servirFuncao(funcao[1], req, res, url);
    else await servirEstatico(url, res);
  } catch (erro) {
    console.error(erro);
    if (!res.headersSent) res.writeHead(500, { 'content-type': TIPOS['.txt'] });
    res.end('Erro interno');
  }
});

servidor.listen(PORTA, HOST, () => console.log(`Servidor local em http://${HOST}:${PORTA}`));
