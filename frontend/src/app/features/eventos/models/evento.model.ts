export interface EventoRequest {
  titulo: string;
  descricao: string | null;
  dataHora: string;
  local: string;
}

export interface Evento extends EventoRequest {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginaEventos {
  content: Evento[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
