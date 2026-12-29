import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CardComponent } from './card.component';

@Component({
  imports: [CardComponent],
  template: `<app-card [variante]="variante()"><p>conteúdo</p></app-card>`,
})
class HostDeTeste {
  readonly variante = input<'destaque' | 'neutro'>('neutro');
}

describe('CardComponent', () => {
  function montar(variante?: 'destaque' | 'neutro') {
    const fixture = TestBed.createComponent(HostDeTeste);
    if (variante) fixture.componentRef.setInput('variante', variante);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('app-card') as HTMLElement;
  }

  it('projeta o conteúdo e usa a variante neutra por padrão', () => {
    const card = montar();

    expect(card.textContent).toContain('conteúdo');
    expect(card.classList).toContain('card');
    expect(card.classList).not.toContain('card--destaque');
  });

  it('a variante destaque liga a classe de destaque', () => {
    const card = montar('destaque');

    expect(card.classList).toContain('card');
    expect(card.classList).toContain('card--destaque');
  });
});
