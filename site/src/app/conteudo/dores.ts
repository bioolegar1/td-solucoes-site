import { Dor } from './tipos';

// Títulos e textos de `original/index.html:618-621`, sem mudar.
// A ligação de cada dor com uma frente é decisão da tarefa 4.0. REVISAR COM A TD.
export const DORES: readonly Dor[] = [
  {
    titulo: 'Retrabalho e erros',
    texto: 'Tarefas refeitas, planilhas soltas e falhas que custam tempo e dinheiro.',
    servico: 'treinamentos-capacitacao',
    icone: 'retrabalho',
  },
  {
    titulo: 'Falta de controle',
    texto: 'Viagens, motoristas e prazos sem acompanhamento de verdade.',
    servico: 'gestao-logistica-operacional',
    icone: 'controle',
  },
  {
    titulo: 'Documento atrasado',
    texto: 'CT-e, MDF-e e comprovações com pendências que travam o faturamento.',
    servico: 'gestao-documental',
    icone: 'documento',
  },
  {
    titulo: 'Custo sem indicador',
    texto: 'Despesas crescendo sem visão clara para decidir com segurança.',
    servico: 'gestao-administrativa-financeira',
    icone: 'custo',
  },
];
