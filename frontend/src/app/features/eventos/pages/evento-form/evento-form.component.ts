import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { EventoRequest } from '../../models/evento.model';
import { EventoService } from '../../services/evento.service';

const naoEmBranco: ValidatorFn = (controle: AbstractControl): ValidationErrors | null =>
  typeof controle.value === 'string' && controle.value.trim().length > 0
    ? null
    : { obrigatorio: true };

const dataPresenteOuFutura: ValidatorFn = (controle: AbstractControl): ValidationErrors | null => {
  if (!controle.value) {
    return null;
  }
  const data = new Date(controle.value);
  return Number.isNaN(data.getTime()) || data.getTime() < Date.now()
    ? { dataInvalida: true }
    : null;
};

@Component({
  selector: 'app-evento-form',
  templateUrl: './evento-form.component.html',
  styleUrl: './evento-form.component.scss'
})
export class EventoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly eventoService = inject(EventoService);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly formulario = this.fb.nonNullable.group({
    titulo: ['', [naoEmBranco, Validators.maxLength(100)]],
    descricao: ['', Validators.maxLength(1000)],
    dataHora: ['', [Validators.required, dataPresenteOuFutura]],
    local: ['', [naoEmBranco, Validators.maxLength(200)]]
  });

  id: number | null = null;
  carregando = false;
  salvando = false;
  erroCarregamento = '';
  erroSalvamento = '';
  errosCampos: string[] = [];
  private dataHoraOriginal = '';
  private dataHoraExibida = '';

  ngOnInit(): void {
    const idParametro = this.rota.snapshot.paramMap.get('id');
    if (idParametro !== null) {
      const id = Number(idParametro);
      if (!/^[1-9]\d*$/.test(idParametro) || !Number.isSafeInteger(id)) {
        this.erroCarregamento = 'Identificador de evento inválido.';
        return;
      }
      this.id = id;
      this.carregarEvento();
    }
  }

  carregarEvento(): void {
    if (this.id === null || this.carregando) {
      return;
    }
    this.carregando = true;
    this.erroCarregamento = '';
    this.eventoService.buscarPorId(this.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.carregando = false)
    ).subscribe({
      next: evento => {
        this.dataHoraOriginal = evento.dataHora;
        // O campo datetime-local aceita no máximo três casas decimais.
        this.dataHoraExibida = evento.dataHora.replace(/(\.\d{3})\d+$/, '$1');
        this.formulario.patchValue({
          titulo: evento.titulo,
          descricao: evento.descricao ?? '',
          dataHora: this.dataHoraExibida,
          local: evento.local
        });
      },
      error: (erro: HttpErrorResponse) => {
        this.erroCarregamento = erro.status === 404
          ? 'Evento não encontrado.'
          : 'Não foi possível carregar o evento. Tente novamente.';
      }
    });
  }

  salvar(): void {
    if (this.salvando || this.carregando || this.erroCarregamento) {
      return;
    }
    this.formulario.controls.dataHora.updateValueAndValidity();
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.erroSalvamento = '';
    this.errosCampos = [];
    this.salvando = true;
    const valores = this.formulario.getRawValue();
    const dados: EventoRequest = {
      titulo: valores.titulo,
      descricao: valores.descricao || null,
      dataHora: this.id !== null && valores.dataHora === this.dataHoraExibida
        ? this.dataHoraOriginal
        : valores.dataHora,
      local: valores.local
    };
    const requisicao = this.id === null
      ? this.eventoService.criar(dados)
      : this.eventoService.atualizar(this.id, dados);

    requisicao.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.salvando = false)
    ).subscribe({
      next: () => {
        this.snackBar.open(
          this.id === null ? 'Evento criado com sucesso.' : 'Evento atualizado com sucesso.',
          'Fechar',
          { duration: 4000 }
        );
        void this.router.navigate(['/events']);
      },
      error: (erro: HttpErrorResponse) => {
        this.erroSalvamento = erro.status === 404
          ? 'Evento não encontrado.'
          : 'Não foi possível salvar o evento. Confira os dados e tente novamente.';
        if (erro.status === 400 && Array.isArray(erro.error?.campos)) {
          this.errosCampos = erro.error.campos
            .filter((campo: unknown): campo is { mensagem: string } =>
              typeof campo === 'object' && campo !== null &&
              'mensagem' in campo && typeof campo.mensagem === 'string')
            .map((campo: { mensagem: string }) => campo.mensagem);
        }
      }
    });
  }
}
