-- V6__modulo_financeiro.sql
-- Módulo Financeiro: categorias, lançamentos e contas bancárias

-- ── Categorias financeiras ──────────────────────────────────────────────────
CREATE TABLE categoria_financeira (
    id          BIGSERIAL PRIMARY KEY,
    nome        VARCHAR(100) NOT NULL,
    tipo        VARCHAR(10)  NOT NULL CHECK (tipo IN ('RECEITA', 'DESPESA')),
    descricao   TEXT,
    ativa       BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Categorias padrão de uma tesouraria de igreja
INSERT INTO categoria_financeira (nome, tipo) VALUES
    ('Dízimo',              'RECEITA'),
    ('Oferta',              'RECEITA'),
    ('Oferta Missionária',  'RECEITA'),
    ('Doação',              'RECEITA'),
    ('Aluguel Recebido',    'RECEITA'),
    ('Outras Receitas',     'RECEITA'),
    ('Salários',            'DESPESA'),
    ('Aluguel Pago',        'DESPESA'),
    ('Água / Luz / Internet','DESPESA'),
    ('Material de Limpeza', 'DESPESA'),
    ('Manutenção',          'DESPESA'),
    ('Missões',             'DESPESA'),
    ('Eventos',             'DESPESA'),
    ('Outras Despesas',     'DESPESA');

-- ── Lançamentos financeiros ─────────────────────────────────────────────────
CREATE TABLE lancamento_financeiro (
    id              BIGSERIAL PRIMARY KEY,
    tipo            VARCHAR(10)     NOT NULL CHECK (tipo IN ('RECEITA', 'DESPESA')),
    descricao       VARCHAR(300)    NOT NULL,
    valor           NUMERIC(15, 2)  NOT NULL CHECK (valor > 0),
    data_lancamento DATE            NOT NULL,
    competencia     VARCHAR(7)      NOT NULL, -- formato: YYYY-MM

    -- Categoria
    categoria_id    BIGINT          NOT NULL,

    -- Vínculo opcional com membro (dízimos/ofertas)
    membro_id       BIGINT,

    -- Forma de pagamento
    forma_pagamento VARCHAR(30)     NOT NULL DEFAULT 'DINHEIRO',
    -- DINHEIRO, PIX, BOLETO, CARTAO_DEBITO, CARTAO_CREDITO, TRANSFERENCIA

    -- Status
    status          VARCHAR(20)     NOT NULL DEFAULT 'CONFIRMADO',
    -- CONFIRMADO, PENDENTE, CANCELADO

    -- Recibo
    numero_recibo   VARCHAR(30),

    -- Observações
    observacoes     TEXT,

    -- Auditoria
    criado_por      VARCHAR(100),
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_lancamento_categoria
        FOREIGN KEY (categoria_id) REFERENCES categoria_financeira(id),
    CONSTRAINT fk_lancamento_membro
        FOREIGN KEY (membro_id) REFERENCES membro(id) ON DELETE SET NULL
);

-- Índices para performance nos relatórios
CREATE INDEX idx_lancamento_tipo         ON lancamento_financeiro(tipo);
CREATE INDEX idx_lancamento_competencia  ON lancamento_financeiro(competencia);
CREATE INDEX idx_lancamento_data         ON lancamento_financeiro(data_lancamento);
CREATE INDEX idx_lancamento_membro       ON lancamento_financeiro(membro_id);
CREATE INDEX idx_lancamento_categoria    ON lancamento_financeiro(categoria_id);
CREATE INDEX idx_lancamento_status       ON lancamento_financeiro(status);