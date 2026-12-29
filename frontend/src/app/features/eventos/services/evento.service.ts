import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Evento, EventoRequest, PaginaEventos } from '../models/evento.model';

@Injectable({
  providedIn: 'root'
})
export class EventoService {
  private readonly url = '/api/events';

  constructor(private readonly http: HttpClient) {}

  listar(page: number, size: number): Observable<PaginaEventos> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<PaginaEventos>(this.url, { params });
  }

  buscarPorId(id: number): Observable<Evento> {
    return this.http.get<Evento>(`${this.url}/${id}`);
  }

  criar(evento: EventoRequest): Observable<Evento> {
    return this.http.post<Evento>(this.url, evento);
  }

  atualizar(id: number, evento: EventoRequest): Observable<Evento> {
    return this.http.put<Evento>(`${this.url}/${id}`, evento);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
