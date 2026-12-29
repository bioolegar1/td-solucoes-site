import { SERVICOS } from './servicos';

describe('SERVICOS', () => {
  it('tem os 4 serviços com os slugs decididos na tarefa 3.0', () => {
    expect(SERVICOS.map((s) => s.slug)).toEqual([
      'gestao-logistica-operacional',
      'gestao-administrativa-financeira',
      'gestao-documental',
      'treinamentos-capacitacao',
    ]);
  });

  it('os slugs são únicos e servem de URL', () => {
    const slugs = SERVICOS.map((s) => s.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('mantém os itens do site antigo (original/index.html:637-673)', () => {
    expect(SERVICOS.map((s) => [s.titulo, ...s.itens])).toEqual([
      [
        'Gestão Logística & Operacional',
        'Agendamento de coletas e entregas',
        'Monitoramento de viagens, motoristas, prazos e clientes',
        'Controle de frota e desempenho operacional',
        'Apoio à manutenção preventiva e corretiva',
      ],
      [
        'Gestão Administrativa & Financeira',
        'Controle de despesas operacionais',
        'Organização documental e comprovações de viagens',
      ],
      [
        'Gestão Documental',
        'Emissão e conferência de CT-e e MDF-e',
        'Controle de documentos de motoristas e veículos',
        'Apoio à contratação e regularização de transportadores agregados',
      ],
      [
        'Treinamentos & Capacitação',
        'Capacitação de motoristas e equipe operacional',
        'Treinamento em processos e rotinas padronizadas',
        'Boas práticas de segurança e conformidade',
        'Integração de novos colaboradores e agregados',
      ],
    ]);
  });

  it('todo serviço tem título e descrição de SEO preenchidos e diferentes entre si', () => {
    for (const s of SERVICOS) {
      expect(s.seo.titulo.trim().length).toBeGreaterThan(0);
      expect(s.seo.descricao.trim().length).toBeGreaterThan(0);
    }
    expect(new Set(SERVICOS.map((s) => s.seo.titulo)).size).toBe(SERVICOS.length);
    expect(new Set(SERVICOS.map((s) => s.seo.descricao)).size).toBe(SERVICOS.length);
  });

  it('a descrição de SEO cabe no resultado de busca (até 160 caracteres)', () => {
    for (const s of SERVICOS) expect(s.seo.descricao.length).toBeLessThanOrEqual(160);
  });
});

describe('ligação dos serviços com as dores', () => {
  it('cada serviço tem exatamente uma dor, que vira "O problema" na página dele', async () => {
    const { DORES } = await import('./dores');

    for (const s of SERVICOS) {
      expect(
        DORES.filter((d) => d.servico === s.slug),
        s.slug,
      ).toHaveLength(1);
    }
  });
});
