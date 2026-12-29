package com.mirante.eventos.exception;

/**
 * Lançada quando um Evento não é encontrado (inexistente ou já excluído
 * logicamente) para o id informado.
 */
public class EventoNaoEncontradoException extends RuntimeException {

    public EventoNaoEncontradoException(Long id) {
        super("Evento não encontrado com id: " + id);
    }

}
