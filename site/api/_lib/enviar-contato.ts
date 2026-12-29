import { Resend } from 'resend';
import { ROTULO_ASSUNTO, type ContatoRequest } from './contato.schema.ts';

export interface EmailEnviado {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

interface ErroDoResend {
  name: string;
  message: string;
  statusCode: number | null;
}

/** O pedaço do SDK do Resend que a função usa. Nos testes, entra um falso sem rede. */
export interface ClienteEmail {
  emails: {
    send(
      email: EmailEnviado,
    ): Promise<{ data: { id: string }; error: null } | { data: null; error: ErroDoResend }>;
  };
}

export type ResultadoEnvio =
  | { resultado: 'ok'; resendId: string }
  | { resultado: 'limite' }
  | { resultado: 'falha'; motivo: string };

export function criarClienteResend(chave: string): ClienteEmail {
  return new Resend(chave);
}

// Nomes de erro de limite e de cota do SDK (`RESEND_ERROR_CODE_KEY` em `resend@6.45.0`).
const ERROS_DE_LIMITE = new Set([
  'rate_limit_exceeded',
  'daily_quota_exceeded',
  'monthly_quota_exceeded',
]);

const NAO_INFORMADO = 'não informado';

// Campos de uma linha: a quebra vira espaço, para o visitante não forjar uma linha "E-mail:" no corpo.
// Inclui os separadores de linha do Unicode (U+0085, U+2028, U+2029), que alguns leitores de e-mail
// também quebram.
const SEPARADORES_DE_LINHA = new RegExp(
  '[\r\n' + String.fromCharCode(0x85, 0x2028, 0x2029) + ']+',
  'g',
);
const umaLinha = (texto: string) => texto.replace(SEPARADORES_DE_LINHA, ' ');

export async function enviarContato(
  dados: ContatoRequest,
  config: { cliente: ClienteEmail; remetente: string; destino: string },
): Promise<ResultadoEnvio> {
  // Texto puro, sem HTML: o que o visitante escreveu chega como texto e não vira marcação.
  const text = [
    `Nome: ${umaLinha(dados.nome)}`,
    `Empresa: ${umaLinha(dados.empresa || NAO_INFORMADO)}`,
    `E-mail: ${dados.email}`,
    `Telefone: ${umaLinha(dados.telefone || NAO_INFORMADO)}`,
    `Assunto: ${ROTULO_ASSUNTO[dados.assunto]}`,
    '',
    'Mensagem:',
    dados.mensagem,
  ].join('\n');

  try {
    const { data, error } = await config.cliente.emails.send({
      from: config.remetente,
      to: config.destino,
      replyTo: dados.email,
      subject: `Novo contato pelo site: ${ROTULO_ASSUNTO[dados.assunto]}`,
      text,
    });
    if (error) {
      return ERROS_DE_LIMITE.has(error.name)
        ? { resultado: 'limite' }
        : { resultado: 'falha', motivo: error.name };
    }
    return { resultado: 'ok', resendId: data.id };
  } catch {
    // Falha de rede ou do SDK: o visitante recebe "erro" e o WhatsApp como alternativa.
    return { resultado: 'falha', motivo: 'excecao' };
  }
}
