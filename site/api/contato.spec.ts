import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ClienteEmail, EmailEnviado } from './_lib/enviar-contato.ts';
import { criarHandler, type Dependencias } from './contato.ts';

const ORIGEM = 'https://tdsolucoeslogisticas.com.br';
const AGORA = 1_767_000_100_000;

const corpoValido = {
  nome: 'Ana Souza',
  empresa: 'Transportes Exemplo',
  email: 'ana.segredo@exemplo.com.br',
  telefone: '(67) 98888-7777',
  assunto: 'diagnostico',
  mensagem: 'Mensagem secreta com mais de dez letras.',
  website: '',
  decorridoMs: 10_000,
};

let enviados: EmailEnviado[];
let respostaDoResend: Awaited<ReturnType<ClienteEmail['emails']['send']>>;
let logs: string[];

function deps(extra: Partial<Dependencias> = {}): Dependencias {
  return {
    cliente: (_chave: string) => ({
      emails: {
        send: async (email: EmailEnviado) => {
          enviados.push(email);
          return respostaDoResend;
        },
      },
    }),
    config: () => ({
      origens: [ORIGEM, 'http://127.0.0.1:4300'],
      remetente: 'Site TD <site@exemplo.com>',
      destino: 'contato@exemplo.com',
      chave: 're_teste',
    }),
    agora: () => AGORA,
    ...extra,
  };
}

function pedido(corpo: unknown, cabecalhos: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/contato', {
    method: 'POST',
    headers: { origin: ORIGEM, 'content-type': 'application/json', ...cabecalhos },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
}

beforeEach(() => {
  enviados = [];
  respostaDoResend = { data: { id: 're-abc' }, error: null };
  logs = [];
  vi.spyOn(console, 'log').mockImplementation((linha: string) => void logs.push(linha));
  vi.spyOn(console, 'error').mockImplementation((linha: string) => void logs.push(String(linha)));
});

afterEach(() => vi.restoreAllMocks());

describe('POST /api/contato', () => {
  it('200: envio válido chama o Resend uma vez e responde { ok: true }', async () => {
    const resposta = await criarHandler(deps())(pedido(corpoValido));

    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ ok: true });
    expect(enviados).toHaveLength(1);
    expect(enviados[0].replyTo).toBe('ana.segredo@exemplo.com.br');
  });

  it('403: origem fora da lista', async () => {
    const resposta = await criarHandler(deps())(
      pedido(corpoValido, { origin: 'https://mal.exemplo' }),
    );

    expect(resposta.status).toBe(403);
    expect(await resposta.json()).toEqual({ erro: 'origem' });
    expect(enviados).toHaveLength(0);
  });

  it('403: pedido sem cabeçalho Origin', async () => {
    const req = new Request('http://localhost/api/contato', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpoValido),
    });

    expect((await criarHandler(deps())(req)).status).toBe(403);
    expect(enviados).toHaveLength(0);
  });

  it('415: corpo que não é JSON', async () => {
    const resposta = await criarHandler(deps())(
      pedido('nome=Ana', { 'content-type': 'application/x-www-form-urlencoded' }),
    );

    expect(resposta.status).toBe(415);
    expect(await resposta.json()).toEqual({ erro: 'tipo' });
    expect(enviados).toHaveLength(0);
  });

  it('413: corpo maior que 10 KB', async () => {
    const resposta = await criarHandler(deps())(
      pedido({ ...corpoValido, mensagem: 'x'.repeat(11 * 1024) }),
    );

    expect(resposta.status).toBe(413);
    expect(await resposta.json()).toEqual({ erro: 'tamanho' });
    expect(enviados).toHaveLength(0);
  });

  it('400: dados inválidos, com a lista de campos', async () => {
    const resposta = await criarHandler(deps())(
      pedido({ ...corpoValido, email: 'x', mensagem: 'oi' }),
    );

    expect(resposta.status).toBe(400);
    expect(await resposta.json()).toEqual({
      erro: 'dados_invalidos',
      campos: ['email', 'mensagem'],
    });
    expect(enviados).toHaveLength(0);
  });

  it('400: JSON malformado', async () => {
    const resposta = await criarHandler(deps())(pedido('{"nome":'));

    expect(resposta.status).toBe(400);
    expect(await resposta.json()).toEqual({ erro: 'dados_invalidos', campos: [] });
  });

  it('armadilha: campo "website" preenchido responde 200 sem enviar', async () => {
    const resposta = await criarHandler(deps())(pedido({ ...corpoValido, website: 'http://spam' }));

    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ ok: true });
    expect(enviados).toHaveLength(0);
  });

  it('armadilha: formulário enviado em menos de 3 s responde 200 sem enviar', async () => {
    const resposta = await criarHandler(deps())(pedido({ ...corpoValido, decorridoMs: 2_999 }));

    expect(resposta.status).toBe(200);
    expect(enviados).toHaveLength(0);
  });

  it('com exatamente 3 s, envia', async () => {
    await criarHandler(deps())(pedido({ ...corpoValido, decorridoMs: 3_000 }));

    expect(enviados).toHaveLength(1);
  });

  it('429: limite do Resend', async () => {
    respostaDoResend = {
      data: null,
      error: { name: 'daily_quota_exceeded', message: 'x', statusCode: 429 },
    };

    const resposta = await criarHandler(deps())(pedido(corpoValido));

    expect(resposta.status).toBe(429);
    expect(await resposta.json()).toEqual({ erro: 'limite' });
  });

  it('502: outra falha do Resend', async () => {
    respostaDoResend = {
      data: null,
      error: { name: 'invalid_api_key', message: 'x', statusCode: 403 },
    };

    const resposta = await criarHandler(deps())(pedido(corpoValido));

    expect(resposta.status).toBe(502);
    expect(await resposta.json()).toEqual({ erro: 'falha_envio' });
  });

  it.each([
    ['chave', { chave: '' }],
    ['remetente', { remetente: '' }],
    ['destino', { destino: '' }],
  ])('502: sem %s configurado, responde e registra, sem chamar o Resend', async (_nome, falta) => {
    const base = deps().config();
    let criouCliente = false;
    const resposta = await criarHandler(
      deps({
        config: () => ({ ...base, ...falta }),
        cliente: () => {
          criouCliente = true;
          throw new Error('Missing API key');
        },
      }),
    )(pedido(corpoValido));

    expect(resposta.status).toBe(502);
    expect(await resposta.json()).toEqual({ erro: 'falha_envio' });
    expect(criouCliente).toBe(false);
    expect(JSON.parse(logs[0])).toMatchObject({ resultado: 'sem_configuracao', status: 502 });
  });

  it('502: se criar o cliente do Resend lançar erro, responde e registra (sem 500)', async () => {
    const resposta = await criarHandler(
      deps({
        cliente: () => {
          throw new Error('Missing API key');
        },
      }),
    )(pedido(corpoValido));

    expect(resposta.status).toBe(502);
    expect(JSON.parse(logs[0])).toMatchObject({
      resultado: 'falha_envio',
      status: 502,
      erroResend: 'cliente',
    });
  });

  it('a armadilha de tempo usa só o tempo medido no navegador, e não o relógio do servidor', async () => {
    // Relógio do servidor muito diferente: não deve importar.
    await criarHandler(deps({ agora: () => 0 }))(pedido(corpoValido));

    expect(enviados).toHaveLength(1);
  });

  it('413: Content-Length declarado acima de 10 KB recusa antes de ler o corpo', async () => {
    let leu = false;
    // Objeto que imita o pedido com um Content-Length declarado maior que o corpo de verdade,
    // para provar que a recusa acontece antes de ler o corpo (`text` não pode ser chamado).
    const req = {
      headers: new Headers({
        origin: ORIGEM,
        'content-type': 'application/json',
        'content-length': String(20 * 1024),
      }),
      text: async () => {
        leu = true;
        return JSON.stringify(corpoValido);
      },
    } as unknown as Request;

    const resposta = await criarHandler(deps())(req);

    expect(resposta.status).toBe(413);
    expect(leu).toBe(false);
  });

  it('415: tipo parecido com JSON, mas diferente, é recusado', async () => {
    const resposta = await criarHandler(deps())(
      pedido(corpoValido, { 'content-type': 'application/jsonx' }),
    );

    expect(resposta.status).toBe(415);
  });

  it('aceita JSON com charset', async () => {
    const resposta = await criarHandler(deps())(
      pedido(corpoValido, { 'content-type': 'application/json; charset=utf-8' }),
    );

    expect(resposta.status).toBe(200);
  });

  it('400: lista cada campo uma vez só, e corpo que não é objeto não inventa campo', async () => {
    // E-mail longo e sem @ gera dois erros no mesmo campo.
    const r1 = await criarHandler(deps())(pedido({ ...corpoValido, email: 'x'.repeat(260) }));
    expect(await r1.json()).toEqual({ erro: 'dados_invalidos', campos: ['email'] });

    const r2 = await criarHandler(deps())(pedido('null'));
    expect(await r2.json()).toEqual({ erro: 'dados_invalidos', campos: [] });
  });

  it('armadilha comprida também responde 200, sem revelar o campo', async () => {
    const resposta = await criarHandler(deps())(
      pedido({ ...corpoValido, website: 'x'.repeat(500) }),
    );

    expect(resposta.status).toBe(200);
    expect(enviados).toHaveLength(0);
  });

  it('o log do 502 guarda o nome do erro do Resend (sem dado pessoal)', async () => {
    respostaDoResend = {
      data: null,
      error: { name: 'invalid_api_key', message: 'x', statusCode: 403 },
    };

    await criarHandler(deps())(pedido(corpoValido));

    expect(JSON.parse(logs[0])).toMatchObject({
      resultado: 'falha_envio',
      erroResend: 'invalid_api_key',
    });
  });

  it('o log tem uma linha JSON por pedido, sem nome, e-mail, telefone nem mensagem', async () => {
    const handler = criarHandler(deps());
    await handler(pedido(corpoValido));
    await handler(pedido({ ...corpoValido, email: 'marcador-xyz-sem-arroba' }));
    respostaDoResend = {
      data: null,
      error: { name: 'invalid_api_key', message: 'x', statusCode: 403 },
    };
    await handler(pedido(corpoValido));

    expect(logs).toHaveLength(3);
    const linhas = logs.map((l) => JSON.parse(l));
    expect(linhas[0]).toMatchObject({ resultado: 'enviado', status: 200, resendId: 're-abc' });
    expect(linhas[1]).toMatchObject({ resultado: 'dados_invalidos', status: 400 });
    expect(linhas[2]).toMatchObject({ resultado: 'falha_envio', status: 502 });
    for (const linha of linhas) expect(typeof linha.duracaoMs).toBe('number');
    const tudo = logs.join('\n');
    for (const dadoPessoal of [
      'Ana Souza',
      'ana.segredo',
      '98888',
      'Mensagem secreta',
      'Transportes',
      'marcador-xyz',
    ]) {
      expect(tudo).not.toContain(dadoPessoal);
    }
  });
});
