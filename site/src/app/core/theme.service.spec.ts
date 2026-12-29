import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let html: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    // `document` global, e não `TestBed.inject`: um dos testes ainda configura o módulo depois.
    html = document.documentElement;
    html.removeAttribute('data-theme');
  });

  afterEach(() => {
    html.removeAttribute('data-theme');
    vi.restoreAllMocks();
  });

  it('lê o tema que o script do index.html já aplicou', () => {
    html.setAttribute('data-theme', 'dark');

    expect(TestBed.inject(ThemeService).tema()).toBe('escuro');
  });

  it('sem atributo aplicado, assume o claro', () => {
    expect(TestBed.inject(ThemeService).tema()).toBe('claro');
  });

  it('alternar troca o tema, o atributo do <html> e grava a escolha', () => {
    html.setAttribute('data-theme', 'light');
    const servico = TestBed.inject(ThemeService);

    servico.alternar();

    expect(servico.tema()).toBe('escuro');
    expect(html.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('td-theme')).toBe('dark');

    servico.alternar();

    expect(servico.tema()).toBe('claro');
    expect(html.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('td-theme')).toBe('light');
  });

  it('no prerender (servidor) não toca no localStorage', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const servico = TestBed.inject(ThemeService);

    servico.alternar();

    expect(localStorage.getItem('td-theme')).toBeNull();
  });

  it('localStorage bloqueado não impede a troca', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('bloqueado', 'SecurityError');
    });
    const servico = TestBed.inject(ThemeService);

    expect(() => servico.alternar()).not.toThrow();
    expect(servico.tema()).toBe('escuro');
  });
});
