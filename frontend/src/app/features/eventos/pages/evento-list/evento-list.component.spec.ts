import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

import { SharedModule } from '../../../../shared/shared.module';
import { PaginaEventos } from '../../models/evento.model';
import { EventoListComponent } from './evento-list.component';

describe('EventoListComponent', () => {
  let fixture: ComponentFixture<EventoListComponent>;
  let http: HttpTestingController;

  const pagina: PaginaEventos = {
    content: [{
      id: 1,
      titulo: 'Encontro de tecnologia',
      descricao: null,
      dataHora: '2030-10-15T14:00:00',
      local: 'Brasília',
      createdAt: '2029-01-01T10:00:00',
      updatedAt: '2029-01-01T10:00:00'
    }],
    totalElements: 11,
    totalPages: 2,
    number: 0,
    size: 10
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EventoListComponent],
      imports: [HttpClientTestingModule, NoopAnimationsModule, RouterTestingModule, SharedModule]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EventoListComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    http.verify();
  });

  it('mostra o carregamento e os eventos recebidos', () => {
    expect(fixture.nativeElement.textContent).toContain('Carregando eventos');
    const requisicao = http.expectOne(req => req.url === '/api/events' && req.params.get('page') === '0');
    expect(requisicao.request.params.get('size')).toBe('10');
    requisicao.flush(pagina);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Encontro de tecnologia');
    expect(fixture.nativeElement.textContent).toContain('15/10/2030 14:00');
    expect(fixture.nativeElement.textContent).toContain('Brasília');
    expect(fixture.nativeElement.textContent).toContain('Itens por página:');
  });

  it('busca a página escolhida', () => {
    http.expectOne(req => req.url === '/api/events').flush(pagina);
    fixture.componentInstance.mudarPagina({ pageIndex: 1, pageSize: 5, length: 11 });
    const requisicao = http.expectOne(req => req.url === '/api/events' && req.params.get('page') === '1');
    expect(requisicao.request.params.get('size')).toBe('5');
    requisicao.flush({ ...pagina, number: 1, size: 5 });
    expect(fixture.componentInstance.pagina).toBe(1);
  });

  it('informa quando não há eventos', () => {
    http.expectOne(req => req.url === '/api/events').flush({
      ...pagina, content: [], totalElements: 0, totalPages: 0
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum evento encontrado.');
  });

  it('permite tentar novamente após uma falha', () => {
    http.expectOne(req => req.url === '/api/events').flush(
      'Erro', { status: 500, statusText: 'Internal Server Error' }
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar os eventos.');

    const botao: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    botao.click();
    http.expectOne(req => req.url === '/api/events').flush(pagina);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Encontro de tecnologia');
  });

  it('descarta uma requisição anterior ao solicitar outra página', () => {
    const anterior = http.expectOne(req => req.url === '/api/events');
    fixture.componentInstance.mudarPagina({ pageIndex: 1, pageSize: 10, length: 11 });
    expect(anterior.cancelled).toBeTrue();
    http.expectOne(req => req.params.get('page') === '1').flush({ ...pagina, number: 1 });
    expect(fixture.componentInstance.pagina).toBe(1);
  });
});
