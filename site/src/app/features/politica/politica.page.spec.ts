import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPRESA } from '../../conteudo/empresa';
import { PoliticaPage } from './politica.page';

describe('PoliticaPage', () => {
  function montar(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PoliticaPage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const limpo = (t: string | null | undefined) => (t ?? '').replace(/\s+/g, ' ').trim();

  it('cita os destinatários: Resend, Vercel, Google Analytics, Google Fonts e WhatsApp', () => {
    const texto = montar().textContent ?? '';

    for (const nome of ['Resend', 'Vercel', 'Google Analytics', 'Google Fonts', 'WhatsApp']) {
      expect(texto, nome).toContain(nome);
    }
  });

  // Os dados da TD ainda valem "PENDENTE"; por isso cada um é conferido no seu lugar, e não por
  // `toContain`, que passaria com qualquer outro PENDENTE da página.
  it('mostra o controlador com os dados de conteudo/empresa.ts, cada um no seu lugar', () => {
    const controlador = limpo(montar().querySelector('.politica__controlador')?.textContent);

    expect(controlador).toContain(
      `é ${EMPRESA.razaoSocial} (${EMPRESA.nome}), CNPJ ${EMPRESA.cnpj}.`,
    );
    expect(controlador).toContain(`assuntos de privacidade: ${EMPRESA.email}.`);
  });

  it('diz quais dados o formulário coleta, para quê, por quanto tempo e como pedir exclusão (RF8.1)', () => {
    const el = montar();
    const texto = limpo(el.textContent);

    for (const trecho of [
      'nome',
      'e-mail',
      'telefone',
      'mensagem',
      'responder',
      'Guarda',
      'exclusão',
    ]) {
      expect(texto, trecho).toContain(trecho);
    }
    expect(texto).toContain(`Prazo de guarda das mensagens: ${EMPRESA.prazoGuardaContatos}.`);
  });

  it('diz que o Google Analytics só carrega com consentimento', () => {
    expect(montar().textContent).toMatch(/Google Analytics[^.]*só[^.]*(aceit|consent)/);
  });

  it('usa os cabeçalhos de seção e o card do site', () => {
    const el = montar();

    expect(el.querySelectorAll('app-section-header').length).toBeGreaterThanOrEqual(5);
    expect(el.querySelector('app-card')).not.toBeNull();
  });
});
