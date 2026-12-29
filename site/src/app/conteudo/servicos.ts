import { Servico } from './tipos';

// Títulos e itens de `original/index.html:637-673`, sem mudar o texto.
// As descrições de SEO juntam esses itens em uma frase. REVISAR COM A TD.
export const SERVICOS: readonly Servico[] = [
  {
    slug: 'gestao-logistica-operacional',
    titulo: 'Gestão Logística & Operacional',
    itens: [
      'Agendamento de coletas e entregas',
      'Monitoramento de viagens, motoristas, prazos e clientes',
      'Controle de frota e desempenho operacional',
      'Apoio à manutenção preventiva e corretiva',
    ],
    seo: {
      titulo: 'Gestão logística e operacional',
      descricao:
        'Agendamento de coletas e entregas, monitoramento de viagens, controle de frota e apoio à manutenção para transportadoras.',
    },
  },
  {
    slug: 'gestao-administrativa-financeira',
    titulo: 'Gestão Administrativa & Financeira',
    itens: [
      'Controle de despesas operacionais',
      'Organização documental e comprovações de viagens',
    ],
    seo: {
      titulo: 'Gestão administrativa e financeira',
      descricao:
        'Controle de despesas operacionais, organização documental e comprovações de viagens para transportadoras e frotas.',
    },
  },
  {
    slug: 'gestao-documental',
    titulo: 'Gestão Documental',
    itens: [
      'Emissão e conferência de CT-e e MDF-e',
      'Controle de documentos de motoristas e veículos',
      'Apoio à contratação e regularização de transportadores agregados',
    ],
    seo: {
      titulo: 'Gestão documental: CT-e, MDF-e e agregados',
      descricao:
        'Emissão e conferência de CT-e e MDF-e, documentos de motoristas e veículos e regularização de transportadores agregados.',
    },
  },
  {
    slug: 'treinamentos-capacitacao',
    titulo: 'Treinamentos & Capacitação',
    itens: [
      'Capacitação de motoristas e equipe operacional',
      'Treinamento em processos e rotinas padronizadas',
      'Boas práticas de segurança e conformidade',
      'Integração de novos colaboradores e agregados',
    ],
    seo: {
      titulo: 'Treinamentos e capacitação para transportadoras',
      descricao:
        'Capacitação de motoristas e equipe, processos padronizados, segurança e conformidade e integração de novos agregados.',
    },
  },
];

export function servicoPorSlug(slug: string): Servico | undefined {
  return SERVICOS.find((s) => s.slug === slug);
}
