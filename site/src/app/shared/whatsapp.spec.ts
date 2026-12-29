import { whatsappUrl } from './whatsapp';

const BASE = 'https://wa.me/5567992039037?text=';

function textoDe(url: string): string | null {
  return new URL(url).searchParams.get('text');
}

describe('whatsappUrl', () => {
  it('usa o número da TD lido do site antigo (original/index.html:935)', () => {
    expect(whatsappUrl('fab').startsWith(BASE)).toBe(true);
  });

  it('sem texto, manda a mensagem padrão do site antigo (original/index.html:937)', () => {
    expect(textoDe(whatsappUrl('fab'))).toBe(
      'Olá! Vim pela página da TD Soluções Logísticas e gostaria de agendar uma conversa.',
    );
  });

  it('codifica o texto: acento, espaço, & e quebra de linha chegam intactos', () => {
    const texto = 'Frota: 12 caminhões & 180 viagens\nCusto R$ 80.000';
    const url = whatsappUrl('simulador', texto);

    expect(url).not.toContain(' ');
    expect(url).not.toContain('\n');
    expect(textoDe(url)).toBe(texto);
  });

  it('na página de serviço, a mensagem padrão cita o serviço', () => {
    expect(textoDe(whatsappUrl('servico:gestao-documental'))).toBe(
      'Olá! Vim pela página da TD Soluções Logísticas e gostaria de falar sobre Gestão Documental.',
    );
  });

  it('slug de serviço desconhecido cai na mensagem padrão', () => {
    expect(textoDe(whatsappUrl('servico:nao-existe'))).toBe(textoDe(whatsappUrl('fab')));
  });
});
