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
      titulo: evento.titulo, descricao: null, dataHora: '2099-10-15T14:00', local: evento.local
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
    expect(componente.formulario.controls.dataHora.value).toBe('2099-10-15T14:00');
    expect(componente.formulario.controls.descricao.value).toBe('');
    componente.formulario.controls.titulo.setValue('Título atualizado');
    componente.salvar();
    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body.dataHora).toBe('2099-10-15T14:00');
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

  it('exibe e envia somente horas e minutos ao editar uma data com segundos', () => {
    iniciar('1');
    const dataHora = '2099-10-15T14:00:00.123456';
    http.expectOne('/api/events/1').flush({ ...evento, dataHora });
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="datetime-local"]');
    expect(input.step).toBe('60');
    expect(input.value).toBe('2099-10-15T14:00');
    componente.formulario.controls.titulo.setValue('Título atualizado');
    componente.salvar();
    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.body.dataHora).toBe('2099-10-15T14:00');
    requisicao.flush(evento);
  });

  it('permite abrir o calendário e selecionar data mantendo o horário digitado', () => {
    iniciar();
    componente.formulario.controls.dataHora.setValue('2099-10-15T14:30');
    fixture.detectChanges();
    const botao: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-controls="calendario-evento"]');
    botao.click();
    fixture.detectChanges();
    expect(botao.getAttribute('aria-expanded')).toBe('true');
    const dia: HTMLElement = fixture.nativeElement.querySelector('[aria-label="16 de outubro de 2099"]');
    expect(dia).not.toBeNull();
    dia.click();
    fixture.detectChanges();
    expect(componente.formulario.controls.dataHora.value).toBe('2099-10-16T14:30');
    expect(botao.getAttribute('aria-expanded')).toBe('true');
    const hora: HTMLSelectElement = fixture.nativeElement.querySelector('#hora-evento');
    const minuto: HTMLSelectElement = fixture.nativeElement.querySelector('#minuto-evento');
    expect(hora.value).toBe('14');
    expect(minuto.value).toBe('30');
    hora.value = '08';
    hora.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    minuto.value = '05';
    minuto.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(componente.formulario.controls.dataHora.value).toBe('2099-10-16T08:05');
    botao.click();
    fixture.detectChanges();
    expect(botao.getAttribute('aria-expanded')).toBe('false');
  });

  it('inicia o horário em meia-noite ao selecionar uma data com campo vazio', () => {
    iniciar();
    const botao: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-controls="calendario-evento"]');
    botao.click();
    fixture.detectChanges();
    const hora: HTMLSelectElement = fixture.nativeElement.querySelector('#hora-evento');
    expect(hora.disabled).toBeTrue();
    componente.selecionarData(new Date(2099, 0, 3));
    fixture.detectChanges();
    expect(hora.disabled).toBeFalse();
    expect(componente.formulario.controls.dataHora.value).toBe('2099-01-03T00:00');
    expect(componente.formulario.controls.dataHora.valid).toBeTrue();
  });

  it('envia data e horário selecionados com precisão de minuto', () => {
    iniciar('1');
    http.expectOne('/api/events/1').flush({ ...evento, dataHora: '2099-10-15T14:00:00.123456' });
    componente.selecionarData(new Date(2099, 10, 5));
    componente.selecionarHorario('hora', '09');
    componente.selecionarHorario('minuto', '45');
    componente.salvar();
    const requisicao = http.expectOne('/api/events/1');
    expect(requisicao.request.body.dataHora).toBe('2099-11-05T09:45');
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
