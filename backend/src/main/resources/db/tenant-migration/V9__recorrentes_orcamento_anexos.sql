-- ============================================================
-- V9 — Lançamentos Recorrentes, Orçamento e Anexos
-- ============================================================

-- 1. Lançamentos Recorrentes (modelo para gerar entradas mensais automaticamente)
CREATE TABLE IF NOT EXISTS lancamento_recorrente (
    id               BIGSERIAL    PRIMARY KEY,
    descricao        VARCHAR(300) NOT NULL,
    valor            NUMERIC(15,2) NOT NULL,
    tipo             VARCHAR(10)  NOT NULL CHECK (tipo IN ('RECEITA','DESPESA')),
    dia_vencimento   INT          NOT NULL DEFAULT 1 CHECK (dia_vencimento BETWEEN 1 AND 31),
    categoria_id     BIGINT       NOT NULL REFERENCES categoria_financeira(id),
    centro_custo_id  BIGINT       REFERENCES centro_custo(id),
    membro_id        BIGINT,
    forma_pagamento  VARCHAR(30)  NOT NULL DEFAULT 'DINHEIRO',
    tipo_documento   VARCHAR(30)  NOT NULL DEFAULT 'SEM_DOCUMENTO',
    observacoes      TEXT,
    ativo            BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_por       VARCHAR(100),
    criado_em        TIMESTAMP    DEFAULT NOW(),
    atualizado_em    TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recorrente_ativo ON lancamento_recorrente (ativo);

-- 2. Orçamento por categoria/competência (planejado vs realizado)
CREATE TABLE IF NOT EXISTS orcamento (
    id              BIGSERIAL     PRIMARY KEY,
    competencia     VARCHAR(7)    NOT NULL,             -- YYYY-MM
    categoria_id    BIGINT        NOT NULL REFERENCES categoria_financeira(id),
    valor_planejado NUMERIC(15,2) NOT NULL,
    CONSTRAINT uq_orcamento_comp_cat UNIQUE (competencia, categoria_id)
);

CREATE INDEX IF NOT EXISTS idx_orcamento_competencia ON orcamento (competencia);

-- 3. Anexos de comprovantes (armazenados no banco como BYTEA)
CREATE TABLE IF NOT EXISTS anexo_lancamento (
    id              BIGSERIAL    PRIMARY KEY,
    lancamento_id   BIGINT       NOT NULL REFERENCES lancamento_financeiro(id) ON DELETE CASCADE,
    nome_arquivo    VARCHAR(255) NOT NULL,
    content_type    VARCHAR(100) NOT NULL,
    dados           BYTEA        NOT NULL,
    tamanho         BIGINT,
    upload_por      VARCHAR(100),
    upload_em       TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_anexo_lancamento_id ON anexo_lancamento (lancamento_id);
