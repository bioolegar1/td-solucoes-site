import { contatoSchema } from './_lib/contato.schema.ts';
import { criarClienteResend, enviarContato, type ClienteEmail } from './_lib/enviar-contato.ts';

// Função da Vercel que recebe o formulário de contato (techspec, seção Controllers). Os demais
// métodos recebem 405, porque só `POST` é exportado.

const LIMITE_CORPO = 10 * 1024;
const TEMPO_MINIMO_MS = 3000;

export interface Dependencias {
  cliente: (chave: string) => ClienteEmail;
  config: () => { origens: string[]; remetente: string; destino: string; chave: string };
  agora: () => number;
}

type Resultado =
  | 'enviado'
  | 'armadilha'
  | 'origem'
  | 'tipo'
  | 'tamanho'
  | 'dados_invalidos'
  | 'limite'
  | 'falha_envio'
  | 'sem_configuracao';

export function criarHandler(deps: Dependencias) {
  return async function POST(request: Request): Promise<Response> {
    const inicio = deps.agora();
    // Uma linha JSON por pedido, sem nenhum dado do visitante (nome, e-mail, telefone, mensagem).
    // `erroResend` é o nome do erro do SDK (por exemplo `invalid_api_key`), que não tem dado pessoal.
    const responder = (
      status: number,
      resultado: Resultado,
      corpo: object,
      extra: { resendId?: string; erroResend?: string } = {},
    ) => {
      console.log(
        JSON.stringify({
          resultado,
          status,
          duracaoMs: deps.agora() - inicio,
          resendId: extra.resendId ?? null,
          ...(extra.erroResend ? { erroResend: extra.erroResend } : {}),
        }),
      );
      return Response.json(corpo, { status });
    };

    const config = deps.config();
    const origem = request.headers.get('origin');
    if (!origem || !config.origens.includes(origem)) {
      return responder(403, 'origem', { erro: 'origem' });
    }

    // Só o tipo de mídia conta; `; charset=utf-8` é aceito.
    const tipo = request.headers.get('content-type') ?? '';
    if (tipo.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return responder(415, 'tipo', { erro: 'tipo' });
    }

    const declarado = Number(request.headers.get('content-length') ?? 0);
    if (declarado > LIMITE_CORPO) return responder(413, 'tamanho', { erro: 'tamanho' });
    const bruto = await request.text();
    if (new TextEncoder().encode(bruto).length > LIMITE_CORPO) {
      return responder(413, 'tamanho', { erro: 'tamanho' });
    }

    let json: unknown;
    try {
      json = JSON.parse(bruto);
    } catch {
      return responder(400, 'dados_invalidos', { erro: 'dados_invalidos', campos: [] });
    }
    const validado = contatoSchema.safeParse(json);
    if (!validado.success) {
      // Um campo com dois erros aparece uma vez; erro na raiz (corpo que não é objeto) não vira campo.
      const campos = [
        ...new Set(
          validado.error.issues.filter((i) => i.path.length > 0).map((i) => String(i.path[0])),
        ),
      ];
      return responder(400, 'dados_invalidos', { erro: 'dados_invalidos', campos });
    }
    const dados = validado.data;

    // Robô: responde como se tivesse enviado, para não ensinar o que foi barrado. O tempo é medido
    // no navegador (`decorridoMs`), para o relógio do visitante não interferir.
    if (dados.website !== '' || dados.decorridoMs < TEMPO_MINIMO_MS) {
      return responder(200, 'armadilha', { ok: true });
    }

    if (!config.chave || !config.remetente || !config.destino) {
      return responder(502, 'sem_configuracao', { erro: 'falha_envio' });
    }

    let cliente: ClienteEmail;
    try {
      cliente = deps.cliente(config.chave);
    } catch {
      // O SDK lança no construtor com chave inválida: responde e registra, em vez de um 500 mudo.
      return responder(502, 'falha_envio', { erro: 'falha_envio' }, { erroResend: 'cliente' });
    }
    const envio = await enviarContato(dados, {
      cliente,
      remetente: config.remetente,
      destino: config.destino,
    });
    if (envio.resultado === 'ok') {
      return responder(200, 'enviado', { ok: true }, { resendId: envio.resendId });
    }
    if (envio.resultado === 'limite') return responder(429, 'limite', { erro: 'limite' });
    return responder(502, 'falha_envio', { erro: 'falha_envio' }, { erroResend: envio.motivo });
  };
}

// Variáveis de ambiente da Vercel. A chave do Resend nunca vai para o código do navegador.
export const POST = criarHandler({
  cliente: criarClienteResend,
  config: () => ({
    origens: (process.env['ORIGENS_PERMITIDAS'] ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    remetente: process.env['CONTATO_REMETENTE'] ?? '',
    destino: process.env['CONTATO_DESTINO'] ?? '',
    chave: process.env['RESEND_API_KEY'] ?? '',
  }),
  agora: () => Date.now(),
});
