package com.mirante.eventos.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Metadados exibidos na documentação Swagger/OpenAPI (disponível em
 * {@code /swagger-ui.html}).
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI eventosOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API de Gestão de Eventos")
                        .description("API REST para cadastro, listagem, edição e exclusão "
                                + "(soft delete) de eventos. Desafio técnico Mirante.")
                        .version("v1")
                        .contact(new Contact().name("Henrique Rocha")));
    }

}
