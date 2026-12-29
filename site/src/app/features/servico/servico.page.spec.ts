import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ServicoPage } from './servico.page';

describe('ServicoPage', () => {
  async function abrir(slug: string) {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'servicos/:slug', component: ServicoPage }])],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/servicos/${slug}`);
    return harness;
  }

  it('slug válido mostra o serviço: H1, problema, o que a TD faz, como funciona e o WhatsApp', async () => {
    const harness = await abrir('gestao-documental');
    const el = harness.routeNativeElement!;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Gestão Documental');
    expect(el.textContent).toContain(
      'CT-e, MDF-e e comprovações com pendências que travam o faturamento.',
    );
    const itens = Array.from(el.querySelectorAll('.servico__itens li')).map((li) =>
      li.textContent?.trim(),
    );
    expect(itens).toEqual([
      'Emissão e conferência de CT-e e MDF-e',
      'Controle de documentos de motoristas e veículos',
      'Apoio à contratação e regularização de transportadores agregados',
    ]);
    expect(el.querySelectorAll('.servico__passos li').length).toBeGreaterThan(0);
    const whatsapp = el.querySelector<HTMLAnchorElement>('a.botao--whatsapp')!;
    expect(new URL(whatsapp.href).searchParams.get('text')).toContain('Gestão Documental');
    expect(TestBed.inject(DOCUMENT).title).toBe(
      'Gestão documental: CT-e, MDF-e e agregados | TD Soluções Logísticas',
    );
  });

  it('slug inexistente mostra a página não encontrada, sem indexar', async () => {
    const harness = await abrir('nao-existe');
    const el = harness.routeNativeElement!;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Página não encontrada');
    expect(
      TestBed.inject(DOCUMENT).head.querySelector('meta[name="robots"]')?.getAttribute('content'),
    ).toBe('noindex');
  });

  it('trocar de serviço sem sair da página troca o H1 e o título', async () => {
    const harness = await abrir('gestao-documental');

    await harness.navigateByUrl('/servicos/treinamentos-capacitacao');

    expect(harness.routeNativeElement!.querySelector('h1')?.textContent?.trim()).toBe(
      'Treinamentos & Capacitação',
    );
    expect(TestBed.inject(DOCUMENT).title).toContain('Treinamentos e capacitação');
    expect(TestBed.inject(Router).url).toBe('/servicos/treinamentos-capacitacao');
  });
});
