import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let documento: Document;
  let seo: SeoService;

  beforeEach(() => {
    documento = TestBed.inject(DOCUMENT);
    seo = TestBed.inject(SeoService);
  });

  afterEach(() => documento.head.querySelector('link[rel="canonical"]')?.remove());

  function meta(seletor: string): string | null | undefined {
    return documento.head.querySelector(`meta[${seletor}]`)?.getAttribute('content');
  }

  it('define título, descrição, Open Graph e canonical da rota', () => {
    seo.definir({
      titulo: 'Gestão Documental',
      descricao: 'CT-e, MDF-e e documentos em dia.',
      caminho: '/servicos/gestao-documental',
    });

    expect(documento.title).toBe('Gestão Documental | TD Soluções Logísticas');
    expect(meta('name="description"')).toBe('CT-e, MDF-e e documentos em dia.');
    expect(meta('property="og:title"')).toBe('Gestão Documental | TD Soluções Logísticas');
    expect(meta('property="og:description"')).toBe('CT-e, MDF-e e documentos em dia.');
    expect(meta('property="og:url"')).toBe(
      'https://tdsolucoeslogisticas.com.br/servicos/gestao-documental',
    );
    expect(meta('property="og:image"')).toBe(
      'https://tdsolucoeslogisticas.com.br/img/og-image.jpg',
    );
    expect(meta('name="twitter:card"')).toBe('summary_large_image');
    // Mesmas metas de imagem e do Twitter do site antigo (`original/index.html:20-26`).
    expect(meta('property="og:image:width"')).toBe('1200');
    expect(meta('property="og:image:height"')).toBe('630');
    expect(meta('property="og:image:alt"')).toBe('TD Soluções Logísticas');
    expect(meta('name="twitter:title"')).toBe('Gestão Documental | TD Soluções Logísticas');
    expect(meta('name="twitter:description"')).toBe('CT-e, MDF-e e documentos em dia.');
    expect(meta('name="twitter:image"')).toBe(
      'https://tdsolucoeslogisticas.com.br/img/og-image.jpg',
    );
    expect(documento.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://tdsolucoeslogisticas.com.br/servicos/gestao-documental',
    );
  });

  it('na página inicial, o título é só o nome da empresa com o slogan e o canonical termina em /', () => {
    seo.definir({ titulo: null, descricao: 'Início.', caminho: '/' });

    expect(documento.title).toBe(
      'TD Soluções Logísticas | Gestão logística e operacional para transportadoras e frotas',
    );
    expect(documento.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://tdsolucoeslogisticas.com.br/',
    );
  });

  it('trocar de rota troca os valores e mantém um único canonical', () => {
    seo.definir({ titulo: 'A', descricao: 'a', caminho: '/a' });
    seo.definir({ titulo: 'B', descricao: 'b', caminho: '/b' });

    expect(documento.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(documento.head.querySelectorAll('meta[name="description"]').length).toBe(1);
    expect(meta('name="description"')).toBe('b');
    expect(documento.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://tdsolucoeslogisticas.com.br/b',
    );
  });

  it('pode pedir para buscadores não indexarem (página 404)', () => {
    seo.definir({ titulo: 'Não encontrada', descricao: 'x', caminho: '/x', indexar: false });
    expect(meta('name="robots"')).toBe('noindex');
    // Página que não deve ser indexada não aponta canonical para si mesma.
    expect(documento.head.querySelector('link[rel="canonical"]')).toBeNull();

    seo.definir({ titulo: 'Outra', descricao: 'y', caminho: '/y' });
    expect(meta('name="robots"')).toBeFalsy();
    expect(documento.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://tdsolucoeslogisticas.com.br/y',
    );
  });
});
