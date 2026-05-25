-- V2__modulo_membros.sql
-- Módulo de Membros: cadastro completo com vínculo familiar e histórico espiritual

CREATE TABLE membro (
    id                    BIGSERIAL PRIMARY KEY,

    -- Dados pessoais
    nome                  VARCHAR(150) NOT NULL,
    nome_social           VARCHAR(150),
    cpf                   VARCHAR(14),
    rg                    VARCHAR(20),
    data_nascimento       DATE,
    sexo                  VARCHAR(20),
    estado_civil          VARCHAR(30),
    profissao             VARCHAR(100),
    naturalidade          VARCHAR(100),
    nacionalidade         VARCHAR(100) DEFAULT 'Brasileira',
    foto_url              VARCHAR(500),

    -- Contato
    email                 VARCHAR(150),
    telefone              VARCHAR(20),
    celular               VARCHAR(20),

    -- Endereço
    cep                   VARCHAR(9),
    logradouro            VARCHAR(200),
    numero                VARCHAR(10),
    complemento           VARCHAR(100),
    bairro                VARCHAR(100),
    cidade                VARCHAR(100),
    estado                VARCHAR(2),

    -- Status do membro
    status                VARCHAR(30) NOT NULL DEFAULT 'ATIVO',
    data_alteracao_status DATE,
    motivo_saida          TEXT,
    igreja_destino        VARCHAR(200),

    -- Histórico espiritual
    data_conversao        DATE,
    data_batismo_agua     DATE,
    data_batismo_espirito DATE,
    data_ingresso         DATE,
    forma_ingresso        VARCHAR(50),

    -- Vínculo familiar (auto-referência)
    responsavel_id        BIGINT,
    tipo_vinculo          VARCHAR(30),
    conjuge_id            BIGINT,

    -- Extras
    observacoes           TEXT,

    -- Auditoria
    criado_por            VARCHAR(100),
    criado_em             TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em         TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_membro_responsavel FOREIGN KEY (responsavel_id)
        REFERENCES membro(id) ON DELETE SET NULL,

    CONSTRAINT fk_membro_conjuge FOREIGN KEY (conjuge_id)
        REFERENCES membro(id) ON DELETE SET NULL
);

-- Índices para performance em buscas comuns
CREATE UNIQUE INDEX idx_membro_cpf       ON membro(cpf)  WHERE cpf IS NOT NULL;
CREATE INDEX idx_membro_nome             ON membro(nome);
CREATE INDEX idx_membro_status           ON membro(status);
CREATE INDEX idx_membro_responsavel      ON membro(responsavel_id);
CREATE INDEX idx_membro_email            ON membro(email);
