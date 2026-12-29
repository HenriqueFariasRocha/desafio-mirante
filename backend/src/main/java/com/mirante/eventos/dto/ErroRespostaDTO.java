package com.mirante.eventos.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Corpo padronizado de respostas de erro da API.
 */
public record ErroRespostaDTO(
        LocalDateTime momento,
        int status,
        String erro,
        String mensagem,
        String caminho,
        List<ErroCampoDTO> campos
) {
}
