package com.mirante.eventos.dto;

/**
 * Detalhe de erro de validação em um campo específico do payload recebido.
 */
public record ErroCampoDTO(
        String campo,
        String mensagem
) {
}
