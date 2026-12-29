import { brl, calcularSimulacao, ENTRADA_PADRAO, mensagemWhatsapp } from './simulacao';

// Teste de caracterização: os valores esperados foram gerados rodando uma cópia literal da conta de
// `original/index.html:999-1019` (`tasks/prd-redesign-site/evidencias/5/caracterizacao.mjs`, saída em
// `saida.txt` na mesma pasta), e não a função deste arquivo.
describe('calcularSimulacao', () => {
  it('a entrada padrão do site antigo dá R$ 4.097 a R$ 7.416 por mês (RF6.3)', () => {
    expect(ENTRADA_PADRAO).toEqual({
      frota: 12,
      viagens: 180,
      custo: 80000,
      horas: 15,
      org: 'media',
    });
    const r = calcularSimulacao(ENTRADA_PADRAO);

    expect(r.ecoMin).toBeCloseTo(4097.2, 6);
    expect(r.ecoMax).toBeCloseTo(7416, 6);
    expect(`${brl(r.ecoMin)} – ${brl(r.ecoMax)}`).toBe('R$ 4.097 – R$ 7.416');
    expect(r.horasRecuperadas).toBe(29);
    expect(r.reducaoErros).toBe(35);
    expect([r.orgHoje, r.orgTd]).toEqual([55, 94]);
  });

  it('a economia anual é a mensal vezes 12', () => {
    const r = calcularSimulacao({
      frota: 37,
      viagens: 910,
      custo: 215000,
      horas: 23,
      org: 'baixa',
    });

    expect(r.ecoMinAno).toBeCloseTo(r.ecoMin * 12, 6);
    expect(r.ecoMaxAno).toBeCloseTo(r.ecoMax * 12, 6);
  });

  it.each([
    // [frota, viagens, custo, horas, org], ecoMin, ecoMax, horas
    [[1, 10, 5000, 2, 'media'], 250.43125, 450.95833333333337, 3],
    [[120, 3000, 600000, 80, 'media'], 39450, 75000, 239],
    [[1, 10, 5000, 2, 'baixa'], 350.43125, 700.9583333333333, 4],
    [[120, 3000, 600000, 80, 'boa'], 27450, 57000, 194],
  ] as const)(
    'mínimos e máximos dos controles: %j',
    ([frota, viagens, custo, horas, org], min, max, h) => {
      const r = calcularSimulacao({ frota, viagens, custo, horas, org });

      expect(r.ecoMin).toBeCloseTo(min, 6);
      expect(r.ecoMax).toBeCloseTo(max, 6);
      expect(r.horasRecuperadas).toBe(h);
    },
  );

  it.each([
    // campo, valor, ecoMin, ecoMax, horas (os outros controles no padrão)
    ['frota', 1, 4047.7, 7306, 28],
    ['frota', 120, 4583.2, 8496, 37],
    ['viagens', 10, 4056.4, 7325.333333333332, 25],
    ['viagens', 3000, 4774, 8920, 85],
    ['custo', 5000, 256.075, 463.5, 29],
    ['custo', 600000, 30729, 55620, 29],
    ['horas', 2, 4097.2, 7416, 7],
    ['horas', 80, 4097.2, 7416, 137],
  ] as const)('%s no extremo (%d), com os outros no padrão', (campo, valor, min, max, h) => {
    const r = calcularSimulacao({ ...ENTRADA_PADRAO, [campo]: valor });

    expect(r.ecoMin).toBeCloseTo(min, 6);
    expect(r.ecoMax).toBeCloseTo(max, 6);
    expect(r.horasRecuperadas).toBe(h);
  });

  it.each([
    ['baixa', 5697.2, 11416, 35, 45, 30, 92],
    ['media', 4097.2, 7416, 29, 35, 55, 94],
    ['boa', 2497.2, 5016, 22, 25, 75, 96],
  ] as const)('organização %s', (org, min, max, horas, erros, hoje, td) => {
    const r = calcularSimulacao({ ...ENTRADA_PADRAO, org });

    expect(r.ecoMin).toBeCloseTo(min, 6);
    expect(r.ecoMax).toBeCloseTo(max, 6);
    expect(r.horasRecuperadas).toBe(horas);
    expect(r.reducaoErros).toBe(erros);
    expect([r.orgHoje, r.orgTd]).toEqual([hoje, td]);
  });
});

describe('mensagemWhatsapp', () => {
  it('é o texto do site antigo (original/index.html:1020-1025)', () => {
    const e = { ...ENTRADA_PADRAO, viagens: 1200 };

    expect(mensagemWhatsapp(e, calcularSimulacao(e))).toBe(
      'Olá! Fiz a simulação no site da TD Soluções Logísticas.\n\n' +
        '• Frota: 12 veículos\n' +
        '• Viagens/mês: 1.200\n' +
        '• Custo operacional: R$ 80.000/mês\n' +
        '• Organização hoje: Média\n\n' +
        'A projeção apontou economia de R$ 4.342 a R$ 7.960 por mês. Quero entender como alcançar isso na prática.',
    );
  });
});
