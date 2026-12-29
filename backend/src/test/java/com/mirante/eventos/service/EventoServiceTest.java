package com.mirante.eventos.service;

import com.mirante.eventos.dto.EventoRequestDTO;
import com.mirante.eventos.dto.EventoResponseDTO;
import com.mirante.eventos.exception.EventoNaoEncontradoException;
import com.mirante.eventos.mapper.EventoMapper;
import com.mirante.eventos.model.Evento;
import com.mirante.eventos.repository.EventoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Testes unitários do {@link EventoService}, isolando a camada de persistência
 * com Mockito.
 */
@ExtendWith(MockitoExtension.class)
class EventoServiceTest {

    @Mock
    private EventoRepository eventoRepository;

    private final EventoMapper eventoMapper = new EventoMapper();

    @InjectMocks
    private EventoService eventoService;

    private Evento eventoExistente;

    @BeforeEach
    void setUp() {
        eventoService = new EventoService(eventoRepository, eventoMapper);

        eventoExistente = Evento.builder()
                .id(1L)
                .titulo("Workshop de Spring Boot")
                .descricao("Workshop introdutório sobre Spring Boot")
                .dataHora(LocalDateTime.now().plusDays(5))
                .local("Auditório Central")
                .deleted(false)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    @Test
    void deveCriarEventoComSucesso() {
        EventoRequestDTO requestDTO = new EventoRequestDTO(
                "Workshop de Spring Boot",
                "Workshop introdutório sobre Spring Boot",
                LocalDateTime.now().plusDays(5),
                "Auditório Central"
        );
        when(eventoRepository.save(any(Evento.class))).thenReturn(eventoExistente);

        EventoResponseDTO resposta = eventoService.criar(requestDTO);

        assertThat(resposta).isNotNull();
        assertThat(resposta.id()).isEqualTo(1L);
        assertThat(resposta.titulo()).isEqualTo("Workshop de Spring Boot");
        verify(eventoRepository).save(any(Evento.class));
    }

    @Test
    void deveListarEventosPaginados() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Evento> pagina = new PageImpl<>(List.of(eventoExistente), pageable, 1);
        when(eventoRepository.findByDeletedFalse(pageable)).thenReturn(pagina);

        Page<EventoResponseDTO> resultado = eventoService.listar(pageable);

        assertThat(resultado.getTotalElements()).isEqualTo(1);
        assertThat(resultado.getContent().get(0).titulo()).isEqualTo("Workshop de Spring Boot");
    }

    @Test
    void deveBuscarEventoPorIdComSucesso() {
        when(eventoRepository.findByIdAndDeletedFalse(1L)).thenReturn(Optional.of(eventoExistente));

        EventoResponseDTO resposta = eventoService.buscarPorId(1L);

        assertThat(resposta.id()).isEqualTo(1L);
        assertThat(resposta.local()).isEqualTo("Auditório Central");
    }

    @Test
    void deveLancarExcecaoAoBuscarEventoInexistente() {
        when(eventoRepository.findByIdAndDeletedFalse(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> eventoService.buscarPorId(99L))
                .isInstanceOf(EventoNaoEncontradoException.class)
                .hasMessageContaining("99");
    }

    @Test
    void deveAtualizarEventoExistente() {
        EventoRequestDTO requestDTO = new EventoRequestDTO(
                "Workshop de Spring Boot - Atualizado",
                "Nova descrição",
                LocalDateTime.now().plusDays(10),
                "Novo Auditório"
        );
        when(eventoRepository.findByIdAndDeletedFalse(1L)).thenReturn(Optional.of(eventoExistente));

        EventoResponseDTO resposta = eventoService.atualizar(1L, requestDTO);

        assertThat(resposta.titulo()).isEqualTo("Workshop de Spring Boot - Atualizado");
        assertThat(resposta.local()).isEqualTo("Novo Auditório");
    }

    @Test
    void deveMarcarEventoComoExcluidoAoInvesDeRemoverFisicamente() {
        when(eventoRepository.findByIdAndDeletedFalse(1L)).thenReturn(Optional.of(eventoExistente));

        eventoService.excluir(1L);

        assertThat(eventoExistente.isDeleted()).isTrue();
        verify(eventoRepository, never()).delete(any(Evento.class));
        verify(eventoRepository, never()).deleteById(any());
    }

}
