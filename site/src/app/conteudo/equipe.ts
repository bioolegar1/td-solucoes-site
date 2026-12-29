import { Pessoa } from './tipos';

// Nomes, cargos e formação de `original/index.html:786-801`. Tamanho das fotos lido dos arquivos.
export const EQUIPE: readonly Pessoa[] = [
  {
    id: 'thiago',
    nome: 'Thiago Braga',
    primeiroNome: 'Thiago',
    cargo: 'Especialista em Logística · Gestor Estratégico',
    formacao: ['Formado em Logística', 'Pós em Cadeia de Suprimentos', 'Gestão Estratégica'],
    foto: { src: 'img/thiago-team.jpg', largura: 500, altura: 608 },
  },
  {
    id: 'daniela',
    nome: 'Daniela de Sousa',
    primeiroNome: 'Daniela',
    cargo: 'Engenheira em Logística · Gestão Operacional',
    formacao: ['Eng. em Logística', 'Gestão Operacional', 'Processos'],
    foto: { src: 'img/daniela-team.jpg', largura: 500, altura: 593 },
  },
];
