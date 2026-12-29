import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { SharedModule } from '../../../../shared/shared.module';
import { Evento } from '../../models/evento.model';
import { EventoDetailComponent } from './evento-detail.component';

describe('EventoDetailComponent', () => {
  let fixture: ComponentFixture<EventoDetailComponent>;
  let componente: EventoDetailComponent;
  let http: HttpTestingController;
  let router: Router;
  let snackBar: MatSnackBar;
  let parametros: Record<string, string>;

  const evento: Evento = {
    id: 1,
    titulo: 'Encontro de tecnologia',
    descricao: 'Um evento sobre tecnologia.',
    dataHora: '2099-10-15T14:00:00',
    local: 'Brasília',
    createdAt: '2029-01-01T10:00:00',
    updatedAt: '2029-01-01T10:00:00'
  };

  beforeEach(async () => {
    parametros = {};
    await TestBed.configureTestingModule({
      declarations: [EventoDetailComponent],
      imports: [HttpClientTestingModule, NoopAnimationsModule, RouterTestingModule, SharedModule],
      providers: [{
        provide: ActivatedRoute,
        useFactory: () => ({ snapshot: { paramMap: convertToParamMap(parametros) } })
      }]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    snackBar = TestBed.inject(MatSnackBar);
    spyOn(router, 'navigate').and.resolveTo(true);
    spyOn(snackBar, 'open');
  });

  function iniciar(id = '1'): void {
    parametros['id'] = id;
    fixture = TestBed.createComponent(EventoDetailComponent);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    http.verify();
  });

  it('carrega e apresenta os detalhes do evento', () => {
    iniciar();
    expect(fixture.nativeElement.textContent).toContain('Carregando evento...');
    http.expectOne('/api/events/1').flush(evento);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Encontro de tecnologia');
    expect(fixture.nativeElement.textContent).toContain('15/10/2099 14:00');
    expect(fixture.nativeElement.textContent).toContain('Brasília');
    expect(fixture.nativeElement.textContent).toContain('Um evento sobre tecnologia.');
    const editar: HTMLAnchorElement = Array.from(fixture.nativeElement.querySelectorAll('a'))
      .find((elemento: unknown): elemento is HTMLAnchorElement =>
        elemento instanceof HTMLAnchorElement && elemento.textContent?.trim() === 'Editar')!;
    expect(editar.getAttribute('href')).toBe('/events/1/edit');
  });

  it('informa quando o evento não possui descrição', () => {
    iniciar();
    http.expectOne('/api/events/1').flush({ ...evento, descricao: null });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhuma descrição informada.');
  });

  it('permite tentar carregar novamente após erro', () => {
    iniciar();
    http.expectOne('/api/events/1').flush(null, { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar o evento.');
    componente.carregarEvento();
    http.expectOne('/api/events/1').flush(evento);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(evento.titulo);
  });

  it('apresenta erro para evento inexistente ou id inválido', () => {
    iniciar();
    http.expectOne('/api/events/1').flush(null, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Evento não encontrado.');
    fixture.destroy();
    iniciar('abc');
    expect(fixture.nativeElement.textContent).toContain('Identificador de evento inválido.');
    http.expectNone(req => req.url.startsWith('/api/events'));
  });

  it('exclui somente após confirmação, sem enviar duas requisições', () => {
    iniciar();
    http.expectOne('/api/events/1').flush(evento);
    componente.excluir();
    http.expectNone('/api/events/1');
    componente.confirmarExclusao();
    componente.excluir();
    componente.excluir();
    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.method).toBe('DELETE');
    expect(componente.excluindo).toBeTrue();
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
    expect(router.navigate).toHaveBeenCalledWith(['/events']);
    expect(snackBar.open).toHaveBeenCalledWith('Evento excluído com sucesso.', 'Fechar', { duration: 4000 });
  });

  it('permite cancelar a confirmação sem excluir', () => {
    iniciar();
    http.expectOne('/api/events/1').flush(evento);
    componente.confirmarExclusao();
    componente.cancelarExclusao();
    componente.excluir();
    expect(componente.confirmandoExclusao).toBeFalse();
    http.expectNone('/api/events/1');
  });

  it('mostra erro de exclusão e permite tentar novamente', () => {
    iniciar();
    http.expectOne('/api/events/1').flush(evento);
    componente.confirmarExclusao();
    componente.excluir();
    http.expectOne('/api/events/1').flush(null, { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível excluir o evento.');
    expect(componente.excluindo).toBeFalse();
    componente.excluir();
    http.expectOne('/api/events/1').flush(null, { status: 204, statusText: 'No Content' });
    expect(router.navigate).toHaveBeenCalledWith(['/events']);
  });

  it('informa quando o evento já não existe no momento da exclusão', () => {
    iniciar();
    http.expectOne('/api/events/1').flush(evento);
    componente.confirmarExclusao();
    componente.excluir();
    http.expectOne('/api/events/1').flush(null, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ele pode já ter sido excluído.');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
