import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ThemeToggleComponent } from './theme-toggle.component';

describe('ThemeToggleComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.inject(DOCUMENT).documentElement.setAttribute('data-theme', 'light');
  });

  afterEach(() => TestBed.inject(DOCUMENT).documentElement.removeAttribute('data-theme'));

  function montar() {
    const fixture = TestBed.createComponent(ThemeToggleComponent);
    fixture.detectChanges();
    const botao = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    return { fixture, botao };
  }

  it('tem nome acessível fixo e aria-pressed falso no tema claro', () => {
    const { botao } = montar();

    expect(botao.getAttribute('aria-label')).toBe('Tema escuro');
    expect(botao.getAttribute('aria-pressed')).toBe('false');
    expect(botao.type).toBe('button');
  });

  it('clicar liga o tema escuro: aria-pressed vira verdadeiro e o nome não muda', () => {
    const { fixture, botao } = montar();

    botao.click();
    fixture.detectChanges();

    expect(botao.getAttribute('aria-pressed')).toBe('true');
    expect(botao.getAttribute('aria-label')).toBe('Tema escuro');
    expect(TestBed.inject(DOCUMENT).documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('os ícones são decorativos', () => {
    const { botao } = montar();

    const icones = Array.from(botao.querySelectorAll('svg'));
    expect(icones.length).toBeGreaterThan(0);
    expect(icones.every((svg) => svg.getAttribute('aria-hidden') === 'true')).toBe(true);
  });
});
