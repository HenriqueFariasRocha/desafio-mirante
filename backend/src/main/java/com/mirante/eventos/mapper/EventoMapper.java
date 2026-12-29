package com.mirante.eventos.mapper;

import com.mirante.eventos.dto.EventoRequestDTO;
import com.mirante.eventos.dto.EventoResponseDTO;
import com.mirante.eventos.model.Evento;
import org.springframework.stereotype.Component;

/**
 * Responsável por converter entre a entidade {@link Evento} e seus DTOs
 * de entrada/saída.
 */
@Component
public class EventoMapper {

    public Evento toEntity(EventoRequestDTO dto) {
        return Evento.builder()
                .titulo(dto.titulo())
                .descricao(dto.descricao())
                .dataHora(dto.dataHora())
                .local(dto.local())
                .build();
    }

    /**
     * Atualiza os campos editáveis de um Evento já existente a partir do DTO
     * recebido, preservando id, flag de exclusão e timestamps.
     */
    public void atualizarEntity(EventoRequestDTO dto, Evento evento) {
        evento.setTitulo(dto.titulo());
        evento.setDescricao(dto.descricao());
        evento.setDataHora(dto.dataHora());
        evento.setLocal(dto.local());
    }

    public EventoResponseDTO toResponseDTO(Evento evento) {
        return new EventoResponseDTO(
                evento.getId(),
                evento.getTitulo(),
                evento.getDescricao(),
                evento.getDataHora(),
                evento.getLocal(),
                evento.getCreatedAt(),
                evento.getUpdatedAt()
        );
    }

}
