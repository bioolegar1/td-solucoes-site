import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteHeaderComponent } from './site-header.component';

describe('SiteHeaderComponent', () => {
  function montar(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('mostra o nome da marca em texto, e não só o logo (RF2.6)', () => {
    const el = montar();
    const marca = el.querySelector('a.marca');

    expect(marca?.getAttribute('href')).toBe('/');
    // O texto do SVG do logo ("T", "D") fica de fora: o logo tem `aria-hidden`.
    expect(marca?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(marca?.querySelector('.marca__nome')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'TD Soluções Logísticas',
    );
  });

  it('não tem WhatsApp, e-mail nem telefone: o único acesso fixo é o botão do WhatsApp (RF2.1)', () => {
    const el = montar();
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href') ?? '');

    expect(hrefs.some((h) => /wa\.me|whatsapp|^mailto:|^tel:/i.test(h))).toBe(false);
  });

  // Decisão do usuário (29/12/2026): no desktop o menu tem "Contato" e o botão "Fale com a gente",
  // como no site antigo. No celular os dois ficam escondidos (medido em e2e/cabecalho.spec.ts).
  it('os links para o contato ficam só no menu e no botão do desktop', () => {
    const el = montar();
    const contato = Array.from(el.querySelectorAll('a')).filter((a) =>
      /#contato$/.test(a.getAttribute('href') ?? ''),
    );

    expect(contato).toHaveLength(2);
    expect(contato.every((a) => a.closest('.cabecalho__nav, .cabecalho__cta'))).toBe(true);
  });

  it('tem o botão de tema', () => {
    expect(montar().querySelector('app-theme-toggle button')).not.toBeNull();
  });
});
