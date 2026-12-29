import { describe, expect, it } from 'vitest';
import { enderecoDoSite } from './endereco-site.mjs';

// O endereço base vira o canonical, o `og:url` e o `og:image`. Sem ele certo, o WhatsApp não monta a
// prévia do link (descrição e imagem com o logo) no endereço onde o site está publicado.
describe('enderecoDoSite', () => {
  it('usa SITE_URL quando definido, sem a barra final', () => {
    expect(enderecoDoSite({ SITE_URL: 'https://exemplo.com.br/' })).toBe('https://exemplo.com.br');
  });

  it('na Vercel, sem SITE_URL, usa o domínio de produção do projeto', () => {
    expect(enderecoDoSite({ VERCEL_PROJECT_PRODUCTION_URL: 'td-solucoes-site.vercel.app' })).toBe(
      'https://td-solucoes-site.vercel.app',
    );
  });

  it('SITE_URL tem prioridade sobre o domínio da Vercel', () => {
    expect(
      enderecoDoSite({
        SITE_URL: 'https://a.com.br',
        VERCEL_PROJECT_PRODUCTION_URL: 'b.vercel.app',
      }),
    ).toBe('https://a.com.br');
  });

  it('sem nenhuma variável, usa o domínio da TD', () => {
    expect(enderecoDoSite({})).toBe('https://tdsolucoeslogisticas.com.br');
  });

  it('recusa endereço sem https', () => {
    expect(() => enderecoDoSite({ SITE_URL: 'http://exemplo.com.br' })).toThrow(/https/);
  });
});
