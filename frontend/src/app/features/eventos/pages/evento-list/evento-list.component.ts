import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatPaginatorIntl, PageEvent } from '@angular/material/paginator';
import { EMPTY, Subject, catchError, switchMap, takeUntil } from 'rxjs';

import { Evento } from '../../models/evento.model';
import { EventoService } from '../../services/evento.service';

function criarPaginadorEmPortugues(): MatPaginatorIntl {
  const paginador = new MatPaginatorIntl();
  paginador.itemsPerPageLabel = 'Itens por página:';
  paginador.nextPageLabel = 'Próxima página';
  paginador.previousPageLabel = 'Página anterior';
  paginador.firstPageLabel = 'Primeira página';
  paginador.lastPageLabel = 'Última página';
  paginador.getRangeLabel = (pagina, tamanho, total) => {
    if (total === 0 || tamanho === 0) {
      return `0 de ${total}`;
    }
    const inicio = pagina * tamanho;
    return `${inicio + 1} a ${Math.min(inicio + tamanho, total)} de ${total}`;
  };
  return paginador;
}

@Component({
  selector: 'app-evento-list',
  templateUrl: './evento-list.component.html',
  styleUrl: './evento-list.component.scss',
  providers: [{ provide: MatPaginatorIntl, useFactory: criarPaginadorEmPortugues }]
})
export class EventoListComponent implements OnInit, OnDestroy {
  readonly colunas = ['titulo', 'dataHora', 'local', 'acoes'];
  eventos: Evento[] = [];
  pagina = 0;
  tamanhoPagina = 10;
  totalEventos = 0;
  carregando = false;
  erro = false;

  private readonly solicitacoes = new Subject<{ pagina: number; tamanho: number }>();
  private readonly destruir = new Subject<void>();

  constructor(private readonly eventoService: EventoService) {}

  ngOnInit(): void {
    this.solicitacoes.pipe(
      switchMap(({ pagina, tamanho }) => {
        this.carregando = true;
        this.erro = false;
        return this.eventoService.listar(pagina, tamanho).pipe(
          catchError(() => {
            this.carregando = false;
            this.erro = true;
            return EMPTY;
          })
        );
      }),
      takeUntil(this.destruir)
    ).subscribe(resultado => {
      this.eventos = resultado.content;
      this.pagina = resultado.number;
      this.tamanhoPagina = resultado.size;
      this.totalEventos = resultado.totalElements;
      this.carregando = false;
    });

    this.carregarEventos();
  }

  carregarEventos(): void {
    this.solicitacoes.next({ pagina: this.pagina, tamanho: this.tamanhoPagina });
  }

  mudarPagina(evento: PageEvent): void {
    this.pagina = evento.pageIndex;
    this.tamanhoPagina = evento.pageSize;
    this.carregarEventos();
  }

  ngOnDestroy(): void {
    this.destruir.next();
    this.destruir.complete();
  }
}
