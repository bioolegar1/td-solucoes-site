import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('monta a moldura: cabeçalho, conteúdo, rodapé e o botão do WhatsApp', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-site-header')).not.toBeNull();
    expect(el.querySelector('main')).not.toBeNull();
    expect(el.querySelector('app-site-footer')).not.toBeNull();
    expect(el.querySelector('app-whatsapp-fab a')?.getAttribute('href')).toMatch(
      /^https:\/\/wa\.me\/5567992039037\?text=/,
    );
  });
});
