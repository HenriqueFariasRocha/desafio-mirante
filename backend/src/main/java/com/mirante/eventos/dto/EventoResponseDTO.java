package com.mirante.eventos.dto;

import java.time.LocalDateTime;

/**
 * Dados de saída retornados pela API ao consultar um Evento.
 */
public record EventoResponseDTO(
        Long id,
        String titulo,
        String descricao,
        LocalDateTime dataHora,
        String local,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
