export interface SeoInfo {
  /** Título da página sem o nome da empresa; `null` na página inicial. */
  titulo: string | null;
  descricao: string;
}

export interface Servico {
  slug: string;
  titulo: string;
  itens: readonly string[];
  seo: SeoInfo & { titulo: string };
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
