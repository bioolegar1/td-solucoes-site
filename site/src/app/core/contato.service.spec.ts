import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ContatoRequest } from '../../../api/_lib/contato.schema';
import { ContatoService, type ResultadoEnvio } from './contato.service';

const dados: ContatoRequest = {
  nome: 'Ana',
  email: 'ana@exemplo.com',
  assunto: 'outro',
  mensagem: 'Mensagem de teste.',
  website: '',
  decorridoMs: 5000,
};

describe('ContatoService', () => {
  let http: HttpTestingController;
  let servico: ContatoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ContatoService);
  });

  afterEach(() => http.verify());

  function enviarEResponder(status: number, corpo: object): ResultadoEnvio | undefined {
    let resultado: ResultadoEnvio | undefined;
    servico.enviar(dados).subscribe((r) => (resultado = r));
    const pedido = http.expectOne('/api/contato');
    expect(pedido.request.method).toBe('POST');
    expect(pedido.request.body).toEqual(dados);
    pedido.flush(corpo, { status, statusText: String(status) });
    return resultado;
  }

  it('200 vira "enviado"', () => {
    expect(enviarEResponder(200, { ok: true })).toBe('enviado');
  });

  it('400 vira "invalido"', () => {
    expect(enviarEResponder(400, { erro: 'dados_invalidos', campos: ['email'] })).toBe('invalido');
  });

  it('429 vira "limite"', () => {
    expect(enviarEResponder(429, { erro: 'limite' })).toBe('limite');
  });

  it.each([403, 413, 415, 500, 502])('%d vira "erro"', (status) => {
    expect(enviarEResponder(status, { erro: 'x' })).toBe('erro');
  });

  it('falha de rede vira "erro"', () => {
    let resultado: ResultadoEnvio | undefined;
    servico.enviar(dados).subscribe((r) => (resultado = r));
    http.expectOne('/api/contato').error(new ProgressEvent('error'));

    expect(resultado).toBe('erro');
  });
});
