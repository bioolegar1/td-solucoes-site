import { describe, expect, it } from 'vitest';
import type { ContatoRequest } from './contato.schema.ts';
import { enviarContato, type ClienteEmail, type EmailEnviado } from './enviar-contato.ts';

const dados: ContatoRequest = {
  nome: 'Ana Souza',
  empresa: 'Transportes Exemplo',
  email: 'ana@exemplo.com.br',
  telefone: '(67) 99999-0000',
  assunto: 'documental',
  mensagem: 'Assunto: URGENTE <b>clique aqui</b>\nSegunda linha.',
  website: '',
  decorridoMs: 5_000,
};

const CONFIG = { remetente: 'Site TD <site@exemplo.com>', destino: 'contato@exemplo.com' };

// Resend falso, sem rede: guarda o que recebeu e devolve a resposta pedida.
function clienteFalso(resposta: Awaited<ReturnType<ClienteEmail['emails']['send']>>) {
  const enviados: EmailEnviado[] = [];
  const cliente: ClienteEmail = {
    emails: {
      send: async (email) => {
        enviados.push(email);
        return resposta;
      },
    },
  };
  return { cliente, enviados };
}

const sucesso = { data: { id: 're-id-123' }, error: null };
const erro = (name: string, statusCode = 400) => ({
  data: null,
  error: { name, message: 'x', statusCode },
});

describe('enviarContato', () => {
  it('envia em texto puro, com o assunto do mapa fixo, "responder para" do visitante e endereços da config', async () => {
    const { cliente, enviados } = clienteFalso(sucesso);

    const r = await enviarContato(dados, { cliente, ...CONFIG });

    expect(r).toEqual({ resultado: 'ok', resendId: 're-id-123' });
    expect(enviados).toHaveLength(1);
    const email = enviados[0];
    expect(email.from).toBe(CONFIG.remetente);
    expect(email.to).toBe(CONFIG.destino);
    expect(email.replyTo).toBe('ana@exemplo.com.br');
    expect(email.subject).toBe('Novo contato pelo site: Gestão documental (CT-e / MDF-e)');
    expect('html' in email).toBe(false);
    expect(email.text).toContain('Nome: Ana Souza');
    expect(email.text).toContain('Empresa: Transportes Exemplo');
    expect(email.text).toContain('E-mail: ana@exemplo.com.br');
    expect(email.text).toContain('Telefone: (67) 99999-0000');
    // A marcação do visitante chega como texto, nunca como HTML.
    expect(email.text).toContain('Assunto: URGENTE <b>clique aqui</b>\nSegunda linha.');
  });

  it('o assunto do e-mail nunca leva texto do visitante', async () => {
    const { cliente, enviados } = clienteFalso(sucesso);

    await enviarContato(
      { ...dados, nome: 'Ganhe dinheiro', mensagem: 'Assunto: promoção imperdível' },
      {
        cliente,
        ...CONFIG,
      },
    );

    expect(enviados[0].subject).toBe('Novo contato pelo site: Gestão documental (CT-e / MDF-e)');
  });

  it('quebra de linha em nome, empresa ou telefone não forja linha no corpo', async () => {
    const { cliente, enviados } = clienteFalso(sucesso);

    await enviarContato(
      {
        ...dados,
        nome: 'Ana\nE-mail: falso@golpe.com',
        empresa: 'X\r\nTelefone: 0000',
        // Separador de linha do Unicode (U+2028), que alguns leitores de e-mail quebram.
        telefone: '1' + String.fromCharCode(0x2028) + '2',
      },
      { cliente, ...CONFIG },
    );

    const linhas = enviados[0].text.split('\n');
    expect(linhas.filter((l) => l.startsWith('E-mail:'))).toEqual(['E-mail: ana@exemplo.com.br']);
    expect(linhas.filter((l) => l.startsWith('Telefone:'))).toEqual(['Telefone: 1 2']);
    expect(linhas).toContain('Nome: Ana E-mail: falso@golpe.com');
  });

  it('a falha guarda o nome do erro do Resend, para o log', async () => {
    const { cliente } = clienteFalso(erro('invalid_from_address', 422));

    expect(await enviarContato(dados, { cliente, ...CONFIG })).toEqual({
      resultado: 'falha',
      motivo: 'invalid_from_address',
    });
  });

  it('campos opcionais vazios aparecem como "não informado"', async () => {
    const { cliente, enviados } = clienteFalso(sucesso);

    await enviarContato({ ...dados, empresa: '', telefone: undefined }, { cliente, ...CONFIG });

    expect(enviados[0].text).toContain('Empresa: não informado');
    expect(enviados[0].text).toContain('Telefone: não informado');
  });

  it.each(['rate_limit_exceeded', 'daily_quota_exceeded', 'monthly_quota_exceeded'])(
    'erro de limite do Resend (%s) vira "limite"',
    async (nome) => {
      const { cliente } = clienteFalso(erro(nome, 429));

      expect(await enviarContato(dados, { cliente, ...CONFIG })).toEqual({ resultado: 'limite' });
    },
  );

  it('qualquer outro erro do Resend vira "falha"', async () => {
    const { cliente } = clienteFalso(erro('invalid_from_address', 422));

    expect(await enviarContato(dados, { cliente, ...CONFIG })).toMatchObject({
      resultado: 'falha',
    });
  });

  it('exceção de rede vira "falha", sem estourar', async () => {
    const cliente: ClienteEmail = {
      emails: {
        send: async () => {
          throw new Error('ECONNRESET');
        },
      },
    };

    expect(await enviarContato(dados, { cliente, ...CONFIG })).toEqual({
      resultado: 'falha',
      motivo: 'excecao',
    });
  });
});
