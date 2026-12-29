export interface SeoInfo {
  /** Título da página sem o nome da empresa; `null` na página inicial. */
  titulo: string | null;
  descricao: string;
}

export interface Servico {
  slug: string;
  titulo: string;
  itens: readonly string[];
  /** Passos de "como funciona" na página do serviço (RF7.2). */
  comoFunciona: readonly string[];
  /** Foto do site antigo na abertura da página do serviço (em `public/img/`). */
  foto: string;
  seo: SeoInfo & { titulo: string };
}

export interface Dor {
  titulo: string;
  texto: string;
  /** Slug da frente que resolve a dor. */
  servico: string;
  /** Ícone do card (traço fino, decorativo). */
  icone: 'retrabalho' | 'controle' | 'documento' | 'custo';
}

export interface Pessoa {
  /** Chave do WhatsApp em `contatos-equipe.gerado.ts`. */
  id: string;
  nome: string;
  primeiroNome: string;
  cargo: string;
  formacao: readonly string[];
  foto: { src: string; largura: number; altura: number };
}

// `autorizado: true` é um tipo literal: cliente ou depoimento sem autorização de uso não compila.
export interface Cliente {
  nome: string;
  logo?: string;
  autorizado: true;
}

export interface Depoimento {
  texto: string;
  nome: string;
  cargo: string;
  empresa: string;
  autorizado: true;
}
