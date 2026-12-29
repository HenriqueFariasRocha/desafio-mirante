import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Evento, EventoRequest, PaginaEventos } from '../models/evento.model';
import { EventoService } from './evento.service';

describe('EventoService', () => {
  let service: EventoService;
  let http: HttpTestingController;

  const dados: EventoRequest = {
    titulo: 'Encontro de tecnologia',
    descricao: null,
    dataHora: '2030-10-15T14:00:00',
    local: 'Brasília'
  };
  const evento: Evento = {
    ...dados,
    id: 1,
    createdAt: '2029-01-01T10:00:00',
    updatedAt: '2029-01-01T10:00:00'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(EventoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista eventos com os parâmetros de paginação', () => {
    const pagina: PaginaEventos = {
      content: [evento],
      totalElements: 1,
      totalPages: 1,
      number: 0,
      size: 10
    };

    service.listar(0, 10).subscribe(resultado => expect(resultado).toEqual(pagina));

    const requisicao = http.expectOne(req =>
      req.url === '/api/events' && req.params.get('page') === '0' && req.params.get('size') === '10'
    );
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(pagina);
  });

  it('busca um evento pelo id', () => {
    service.buscarPorId(1).subscribe(resultado => expect(resultado).toEqual(evento));

    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(evento);
  });

  it('cria um evento', () => {
    service.criar(dados).subscribe(resultado => expect(resultado).toEqual(evento));

    const requisicao = http.expectOne('/api/events');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(dados);
    requisicao.flush(evento, { status: 201, statusText: 'Created' });
  });

  it('atualiza um evento', () => {
    service.atualizar(1, dados).subscribe(resultado => expect(resultado).toEqual(evento));

    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toEqual(dados);
    requisicao.flush(evento);
  });

  it('exclui um evento', () => {
    service.excluir(1).subscribe();

    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.method).toBe('DELETE');
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('propaga erros da API', () => {
    service.buscarPorId(99).subscribe({
      next: () => fail('A requisição deveria retornar um erro'),
      error: erro => expect(erro.status).toBe(404)
    });

    http.expectOne('/api/events/99').flush(
      { mensagem: 'Evento não encontrado' },
      { status: 404, statusText: 'Not Found' }
    );
  });
});
