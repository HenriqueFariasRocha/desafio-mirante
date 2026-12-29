package com.mirante.eventos.service;

import com.mirante.eventos.dto.EventoRequestDTO;
import com.mirante.eventos.dto.EventoResponseDTO;
import com.mirante.eventos.exception.EventoNaoEncontradoException;
import com.mirante.eventos.mapper.EventoMapper;
import com.mirante.eventos.model.Evento;
import com.mirante.eventos.repository.EventoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regras de negócio relacionadas ao Evento: criação, listagem, busca,
 * atualização e exclusão (soft delete).
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventoService {

    private final EventoRepository eventoRepository;
    private final EventoMapper eventoMapper;

    public Page<EventoResponseDTO> listar(Pageable pageable) {
        return eventoRepository.findByDeletedFalse(pageable)
                .map(eventoMapper::toResponseDTO);
    }

    public EventoResponseDTO buscarPorId(Long id) {
        return eventoMapper.toResponseDTO(buscarEventoAtivo(id));
    }

    @Transactional
    public EventoResponseDTO criar(EventoRequestDTO dto) {
        Evento evento = eventoMapper.toEntity(dto);
        Evento eventoSalvo = eventoRepository.save(evento);
        return eventoMapper.toResponseDTO(eventoSalvo);
    }

    @Transactional
    public EventoResponseDTO atualizar(Long id, EventoRequestDTO dto) {
        Evento evento = buscarEventoAtivo(id);
        eventoMapper.atualizarEntity(dto, evento);
        // Evento gerenciado pelo JPA: a atualização é persistida via dirty checking
        // ao final da transação, sem necessidade de chamar save() explicitamente.
        return eventoMapper.toResponseDTO(evento);
    }

    @Transactional
    public void excluir(Long id) {
        Evento evento = buscarEventoAtivo(id);
        evento.setDeleted(true);
    }

    private Evento buscarEventoAtivo(Long id) {
        return eventoRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new EventoNaoEncontradoException(id));
    }

}
