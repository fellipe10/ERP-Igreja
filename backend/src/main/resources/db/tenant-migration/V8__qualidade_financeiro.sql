-- ============================================================
-- V8 — Qualidade do módulo financeiro
-- ============================================================

-- 1. Auditoria de atualização em lancamento_financeiro
ALTER TABLE lancamento_financeiro
    ADD COLUMN IF NOT EXISTS atualizado_por    VARCHAR(100),
    ADD COLUMN IF NOT EXISTS motivo_cancelamento TEXT;

-- 2. Sequência de recibos por ano (numeração profissional REC-YYYY-NNNNN)
CREATE TABLE IF NOT EXISTS sequencia_recibo (
    ano           INTEGER NOT NULL,
    ultimo_numero BIGINT  NOT NULL DEFAULT 0,
    PRIMARY KEY (ano)
);

-- 3. Controle de fechamento de período financeiro
CREATE TABLE IF NOT EXISTS periodo_financeiro (
    competencia  VARCHAR(7)   NOT NULL PRIMARY KEY,  -- formato YYYY-MM
    fechado      BOOLEAN      NOT NULL DEFAULT FALSE,
    fechado_por  VARCHAR(100),
    fechado_em   TIMESTAMP
);

-- Índice para buscas por status de fechamento
CREATE INDEX IF NOT EXISTS idx_periodo_financeiro_fechado ON periodo_financeiro (fechado);
