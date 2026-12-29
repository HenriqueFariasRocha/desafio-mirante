import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { Evento } from '../../models/evento.model';
import { EventoService } from '../../services/evento.service';

@Component({
  selector: 'app-evento-detail',
  templateUrl: './evento-detail.component.html',
  styleUrl: './evento-detail.component.scss'
})
export class EventoDetailComponent implements OnInit {
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly eventoService = inject(EventoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  id: number | null = null;
  evento: Evento | null = null;
  carregando = false;
  excluindo = false;
  confirmandoExclusao = false;
  erroCarregamento = '';
  erroExclusao = '';

  ngOnInit(): void {
    const parametro = this.rota.snapshot.paramMap.get('id');
    const id = Number(parametro);
    if (parametro === null || !/^[1-9]\d*$/.test(parametro) || !Number.isSafeInteger(id)) {
      this.erroCarregamento = 'Identificador de evento inválido.';
      return;
    }
    this.id = id;
    this.carregarEvento();
  }

  carregarEvento(): void {
    if (this.id === null || this.carregando || this.excluindo) {
      return;
    }
    this.carregando = true;
    this.erroCarregamento = '';
    this.eventoService.buscarPorId(this.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.carregando = false)
    ).subscribe({
      next: evento => this.evento = evento,
      error: (erro: HttpErrorResponse) => {
        this.evento = null;
        this.erroCarregamento = erro.status === 404
          ? 'Evento não encontrado.'
          : 'Não foi possível carregar o evento. Tente novamente.';
      }
    });
  }

  confirmarExclusao(): void {
    if (this.evento && !this.excluindo) {
      this.erroExclusao = '';
      this.confirmandoExclusao = true;
    }
  }

  cancelarExclusao(): void {
    if (!this.excluindo) {
      this.confirmandoExclusao = false;
      this.erroExclusao = '';
    }
  }

  excluir(): void {
    if (!this.evento || !this.confirmandoExclusao || this.excluindo) {
      return;
    }
    this.excluindo = true;
    this.erroExclusao = '';
    this.eventoService.excluir(this.evento.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.excluindo = false)
    ).subscribe({
      next: () => {
        this.snackBar.open('Evento excluído com sucesso.', 'Fechar', { duration: 4000 });
        void this.router.navigate(['/events']);
      },
      error: (erro: HttpErrorResponse) => {
        this.erroExclusao = erro.status === 404
          ? 'Este evento não foi encontrado. Ele pode já ter sido excluído.'
          : 'Não foi possível excluir o evento. Tente novamente.';
      }
    });
  }
}
