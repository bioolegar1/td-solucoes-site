import { EMPRESA } from '../conteudo/empresa';
import { servicoPorSlug } from '../conteudo/servicos';

/** De onde saiu o clique; vira o parâmetro `origem` do evento de métricas na tarefa 9.0. */
export type OrigemWhatsapp =
  'fab' | 'topo' | 'simulador' | 'contato' | 'rodape' | 'nao-encontrada' | `servico:${string}`;

// `original/index.html:937`.
const MENSAGEM_PADRAO =
  'Olá! Vim pela página da TD Soluções Logísticas e gostaria de agendar uma conversa.';

/**
 * Link do WhatsApp da TD. É uma função pura para o `href` sair pronto no HTML pré-renderizado,
 * sem depender de JavaScript (RF2.3).
 */
export function whatsappUrl(origem: OrigemWhatsapp, texto?: string): string {
  return `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(texto ?? mensagemPara(origem))}`;
}

/** Link para um número qualquer (WhatsApp de cada profissional da equipe). */
export function whatsappParaNumero(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

/** `5567992039037` vira `(67) 99203-9037`; fixo de 8 dígitos vira `(67) 3333-4444`. */
export function formatarTelefone(numero: string): string {
  const ddd = numero.slice(2, 4);
  const resto = numero.slice(4);
  const corte = resto.length - 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

function mensagemPara(origem: OrigemWhatsapp): string {
  const servico = origem.startsWith('servico:')
    ? servicoPorSlug(origem.slice('servico:'.length))
    : undefined;
  if (!servico) return MENSAGEM_PADRAO;
  // Variação da mensagem do site antigo, decidida na tarefa 3.0. REVISAR COM A TD.
  return `Olá! Vim pela página da TD Soluções Logísticas e gostaria de falar sobre ${servico.titulo}.`;
}
