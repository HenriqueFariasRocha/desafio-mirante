CREATE TABLE eventos (
    id          BIGSERIAL PRIMARY KEY,
    titulo      VARCHAR(100)  NOT NULL,
    descricao   VARCHAR(1000),
    data_hora   TIMESTAMP     NOT NULL,
    local       VARCHAR(200)  NOT NULL,
    deleted     BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE eventos IS 'Eventos cadastrados no sistema de Gestao de Eventos';
COMMENT ON COLUMN eventos.deleted IS 'Flag de soft delete: true quando o evento foi excluido logicamente';

-- Acelera a listagem padrao (somente eventos nao excluidos, ordenados por data)
CREATE INDEX idx_eventos_deleted_data_hora ON eventos (deleted, data_hora);
