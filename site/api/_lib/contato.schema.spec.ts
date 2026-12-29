import { describe, expect, it } from 'vitest';
import { ASSUNTOS, contatoSchema, ROTULO_ASSUNTO } from './contato.schema.ts';

const valido = {
  nome: 'Ana Souza',
  empresa: 'Transportes Exemplo',
  email: 'ana@exemplo.com.br',
  telefone: '(67) 99999-0000',
  assunto: 'documental',
  mensagem: 'Quero falar sobre CT-e e MDF-e.',
  website: '',
  decorridoMs: 12_000,
};

function camposComErro(dados: unknown): string[] {
  const r = contatoSchema.safeParse(dados);
  return r.success ? [] : [...new Set(r.error.issues.map((i) => String(i.path[0])))];
}

describe('contatoSchema', () => {
  it('aceita um envio válido e tira os espaços das pontas de todo texto', () => {
    const r = contatoSchema.parse({
      ...valido,
      nome: '  Ana Souza  ',
      email: ' ana@exemplo.com.br ',
    });

    expect(r.nome).toBe('Ana Souza');
    expect(r.email).toBe('ana@exemplo.com.br');
  });

  it('empresa e telefone são opcionais', () => {
    const { empresa: _e, telefone: _t, ...semOpcionais } = valido;

    expect(camposComErro(semOpcionais)).toEqual([]);
    expect(camposComErro({ ...valido, empresa: '', telefone: '' })).toEqual([]);
  });

  it.each([
    ['nome', 'A'],
    ['nome', 'x'.repeat(101)],
    ['empresa', 'x'.repeat(121)],
    ['email', 'sem-arroba'],
    ['email', `${'x'.repeat(250)}@a.com`],
    ['telefone', '9'.repeat(31)],
    ['mensagem', 'curta'],
    ['mensagem', 'x'.repeat(3001)],
  ])('recusa %s fora do limite', (campo, valor) => {
    expect(camposComErro({ ...valido, [campo]: valor })).toEqual([campo]);
  });

  it('aceita os valores exatamente no limite', () => {
    expect(
      camposComErro({
        ...valido,
        nome: 'x'.repeat(100),
        empresa: 'x'.repeat(120),
        telefone: '9'.repeat(30),
        mensagem: 'x'.repeat(3000),
      }),
    ).toEqual([]);
    expect(camposComErro({ ...valido, nome: 'Al', mensagem: 'x'.repeat(10) })).toEqual([]);
  });

  it('texto só com espaços conta como vazio', () => {
    expect(camposComErro({ ...valido, nome: '      ', mensagem: '              ' })).toEqual([
      'nome',
      'mensagem',
    ]);
  });

  it('recusa assunto fora das 6 opções', () => {
    expect(camposComErro({ ...valido, assunto: 'Assunto: <script>' })).toEqual(['assunto']);
  });

  it('exige o campo armadilha e a hora de início', () => {
    const { website: _w, decorridoMs: _d, ...semControle } = valido;

    expect(camposComErro(semControle)).toEqual(['website', 'decorridoMs']);
    expect(camposComErro({ ...valido, decorridoMs: 'ontem' })).toEqual(['decorridoMs']);
  });

  it('tem um rótulo fixo para cada assunto, com os textos do formulário antigo', () => {
    expect(ASSUNTOS).toEqual([
      'diagnostico',
      'logistica',
      'administrativa',
      'documental',
      'treinamento',
      'outro',
    ]);
    expect(Object.values(ROTULO_ASSUNTO)).toEqual([
      'Quero um diagnóstico da operação',
      'Gestão logística e operacional',
      'Gestão administrativa e financeira',
      'Gestão documental (CT-e / MDF-e)',
      'Treinamentos e capacitação',
      'Outro assunto',
    ]);
  });
});
