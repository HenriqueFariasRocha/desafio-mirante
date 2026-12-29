import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap, ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { SharedModule } from '../../../../shared/shared.module';
import { Evento } from '../../models/evento.model';
import { EventoFormComponent } from './evento-form.component';

describe('EventoFormComponent', () => {
  let fixture: ComponentFixture<EventoFormComponent>;
  let componente: EventoFormComponent;
  let http: HttpTestingController;
  let router: Router;
  let parametros: Record<string, string>;

  const evento: Evento = {
    id: 1,
    titulo: 'Encontro de tecnologia',
    descricao: null,
    dataHora: '2099-10-15T14:00:00',
    local: 'Brasília',
    createdAt: '2029-01-01T10:00:00',
    updatedAt: '2029-01-01T10:00:00'
  };

  beforeEach(async () => {
    parametros = {};
    await TestBed.configureTestingModule({
      declarations: [EventoFormComponent],
      imports: [HttpClientTestingModule, NoopAnimationsModule, RouterTestingModule, SharedModule],
      providers: [{
        provide: ActivatedRoute,
        useFactory: () => ({ snapshot: { paramMap: convertToParamMap(parametros) } })
      }]
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
  });

  function iniciar(id?: string): void {
    if (id !== undefined) {
      parametros['id'] = id;
    }
    fixture = TestBed.createComponent(EventoFormComponent);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  }

  afterEach(() => {
    fixture?.destroy();
    http.verify();
  });

  it('valida campos obrigatórios, tamanho e data passada antes de enviar', () => {
    iniciar();
    componente.formulario.setValue({
      titulo: '   ',
      descricao: 'a'.repeat(1001),
      dataHora: '2000-01-01T12:00',
      local: ' '
    });
    componente.salvar();
    expect(componente.formulario.controls.titulo.hasError('obrigatorio')).toBeTrue();
    expect(componente.formulario.controls.descricao.hasError('maxlength')).toBeTrue();
    expect(componente.formulario.controls.dataHora.hasError('dataInvalida')).toBeTrue();
    expect(componente.formulario.controls.local.hasError('obrigatorio')).toBeTrue();
    http.expectNone('/api/events');
  });

  it('cria evento e retorna à listagem', () => {
    iniciar();
    componente.formulario.setValue({
      titulo: evento.titulo, descricao: '', dataHora: evento.dataHora, local: evento.local
    });
    componente.salvar();
    componente.salvar();
    const requisicao = http.expectOne('/api/events');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      titulo: evento.titulo, descricao: null, dataHora: evento.dataHora, local: evento.local
    });
    expect(componente.salvando).toBeTrue();
    requisicao.flush(evento);
    expect(componente.salvando).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/events']);
  });

  it('carrega e atualiza um evento sem converter a data para UTC', () => {
    iniciar('1');
    expect(componente.carregando).toBeTrue();
    http.expectOne('/api/events/1').flush(evento);
    fixture.detectChanges();
    expect(componente.formulario.controls.dataHora.value).toBe(evento.dataHora);
    expect(componente.formulario.controls.descricao.value).toBe('');
    componente.formulario.controls.titulo.setValue('Título atualizado');
    componente.salvar();
    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body.dataHora).toBe(evento.dataHora);
    expect(requisicao.request.body.titulo).toBe('Título atualizado');
    requisicao.flush({ ...evento, titulo: 'Título atualizado' });
    expect(router.navigate).toHaveBeenCalledWith(['/events']);
  });

  it('permite tentar novamente quando o carregamento falha', () => {
    iniciar('1');
    http.expectOne('/api/events/1').flush(null, { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar o evento');
    componente.carregarEvento();
    http.expectOne('/api/events/1').flush(evento);
    fixture.detectChanges();
    expect(componente.erroCarregamento).toBe('');
    expect(componente.formulario.controls.titulo.value).toBe(evento.titulo);
  });

  it('preserva a precisão da data original ao editar outros campos', () => {
    iniciar('1');
    const dataHora = '2099-10-15T14:00:00.123456';
    http.expectOne('/api/events/1').flush({ ...evento, dataHora });
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="datetime-local"]');
    expect(input.value).toBe('2099-10-15T14:00:00.123');
    componente.formulario.controls.titulo.setValue('Título atualizado');
    componente.salvar();
    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.body.dataHora).toBe(dataHora);
    requisicao.flush(evento);
  });

  it('informa quando o evento não existe', () => {
    iniciar('1');
    http.expectOne('/api/events/1').flush(null, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Evento não encontrado.');
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });

  it('rejeita identificador inválido sem consultar a API', () => {
    iniciar('abc');
    expect(componente.erroCarregamento).toBe('Identificador de evento inválido.');
    http.expectNone(req => req.url.startsWith('/api/events'));
  });

  it('exibe erros de validação da API e permite nova tentativa', () => {
    iniciar();
    componente.formulario.setValue({
      titulo: evento.titulo, descricao: '', dataHora: evento.dataHora, local: evento.local
    });
    componente.salvar();
    http.expectOne('/api/events').flush(
      { campos: [{ campo: 'dataHora', mensagem: 'Data inválida no servidor' }] },
      { status: 400, statusText: 'Bad Request' }
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Data inválida no servidor');
    expect(componente.salvando).toBeFalse();
    componente.salvar();
    expect(componente.errosCampos).toEqual([]);
    http.expectOne('/api/events').flush(evento);
  });
});
