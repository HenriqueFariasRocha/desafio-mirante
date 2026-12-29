package com.mirante.eventos.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

/**
 * Dados de entrada para criação e atualização de um Evento.
 */
public record EventoRequestDTO(

        @NotBlank(message = "O título é obrigatório")
        @Size(max = 100, message = "O título deve ter no máximo 100 caracteres")
        String titulo,

        @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres")
        String descricao,

        @NotNull(message = "A data e hora do evento são obrigatórias")
        @FutureOrPresent(message = "A data e hora do evento devem ser no presente ou futuro")
        LocalDateTime dataHora,

        @NotBlank(message = "O local é obrigatório")
        @Size(max = 200, message = "O local deve ter no máximo 200 caracteres")
        String local

) {
}
