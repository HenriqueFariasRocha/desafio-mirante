package com.mirante.eventos.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mirante.eventos.dto.EventoRequestDTO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste de integração que sobe o contexto completo da aplicação e dispara os
 * endpoints REST de Evento em memória (H2), validando o fluxo de ponta a ponta:
 * Controller, Service, Repository e banco.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class EventoControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void deveRealizarFluxoCompletoDeCrudComSoftDelete() throws Exception {
        EventoRequestDTO requestDTO = new EventoRequestDTO(
                "Conferência de Tecnologia",
                "Evento anual sobre inovação e tecnologia",
                LocalDateTime.now().plusDays(15),
                "Centro de Convenções"
        );

        // Cria o evento
        String resposta = mockMvc.perform(post("/api/events")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(requestDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Conferência de Tecnologia"))
                .andReturn().getResponse().getContentAsString();

        Long id = objectMapper.readTree(resposta).get("id").asLong();

        // Aparece na listagem paginada
        mockMvc.perform(get("/api/events").param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()", greaterThanOrEqualTo(1)));

        // Busca os detalhes
        mockMvc.perform(get("/api/events/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.local").value("Centro de Convenções"));

        // Atualiza o evento
        EventoRequestDTO requestAtualizacao = new EventoRequestDTO(
                "Conferência de Tecnologia - Edição 2026",
                "Evento anual sobre inovação e tecnologia",
                LocalDateTime.now().plusDays(20),
                "Centro de Convenções - Pavilhão B"
        );
        mockMvc.perform(put("/api/events/{id}", id)
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(requestAtualizacao)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Conferência de Tecnologia - Edição 2026"));

        // Remove (soft delete)
        mockMvc.perform(delete("/api/events/{id}", id))
                .andExpect(status().isNoContent());

        // Não deve mais ser encontrado (foi excluído logicamente)
        mockMvc.perform(get("/api/events/{id}", id))
                .andExpect(status().isNotFound());
    }

    @Test
    void deveRetornarBadRequestQuandoDadosInvalidos() throws Exception {
        EventoRequestDTO requestInvalido = new EventoRequestDTO("", null, null, "");

        mockMvc.perform(post("/api/events")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(requestInvalido)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos").isArray());
    }

}
