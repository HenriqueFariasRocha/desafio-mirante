package com.mirante.eventos.controller;

import com.mirante.eventos.dto.EventoRequestDTO;
import com.mirante.eventos.dto.EventoResponseDTO;
import com.mirante.eventos.service.EventoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints REST para gestão de Eventos.
 */
@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
@Tag(name = "Eventos", description = "Cadastro, listagem, edição e exclusão de eventos")
public class EventoController {

    private final EventoService eventoService;

    @GetMapping
    @Operation(summary = "Lista eventos de forma paginada (somente os não excluídos)")
    public Page<EventoResponseDTO> listar(
            @PageableDefault(size = 10, sort = "dataHora") Pageable pageable) {
        return eventoService.listar(pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca os detalhes de um evento pelo id")
    public EventoResponseDTO buscarPorId(@PathVariable Long id) {
        return eventoService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria um novo evento")
    public EventoResponseDTO criar(@Valid @RequestBody EventoRequestDTO dto) {
        return eventoService.criar(dto);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza um evento existente")
    public EventoResponseDTO atualizar(@PathVariable Long id, @Valid @RequestBody EventoRequestDTO dto) {
        return eventoService.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove um evento (soft delete)")
    public void excluir(@PathVariable Long id) {
        eventoService.excluir(id);
    }

}
