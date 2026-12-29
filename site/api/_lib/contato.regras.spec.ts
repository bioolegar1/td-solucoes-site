import { describe, expect, it } from 'vitest';
import { regexes } from 'zod/v4/core';
import { FORMATO_EMAIL } from './contato.regras.ts';
import { contatoSchema } from './contato.schema.ts';

describe('FORMATO_EMAIL', () => {
  it('é a mesma regra de e-mail do zod: se o zod mudar a dele, este teste avisa', () => {
    expect(FORMATO_EMAIL.source).toBe(regexes.email.source);
    expect(FORMATO_EMAIL.flags).toBe(regexes.email.flags);
  });

  it.each(['ana@empresa', 'a@b.c', 'ana@@empresa.com', 'ana empresa@x.com'])(
    'recusa %s, na tela e na função',
    (email) => {
      expect(FORMATO_EMAIL.test(email)).toBe(false);
      const r = contatoSchema.safeParse({
        nome: 'Ana',
        email,
        assunto: 'outro',
        mensagem: 'Mensagem de teste.',
        website: '',
        decorridoMs: 5000,
      });
      expect(r.success).toBe(false);
    },
  );

  it.each(['ana@empresa.com.br', 'ana.souza+frota@exemplo.com'])('aceita %s', (email) => {
    expect(FORMATO_EMAIL.test(email)).toBe(true);
  });
});
