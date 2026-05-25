-- V7__centro_custo_tipo_documento.sql
-- Adiciona Centro de Custo e Tipo de Documento ao módulo financeiro

-- ── Centro de Custo ──────────────────────────────────────────────────────────
CREATE TABLE centro_custo (
    id            BIGSERIAL PRIMARY KEY,
    nome          VARCHAR(100) NOT NULL,
    descricao     TEXT,
    ativo         BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Centros de custo padrão de uma igreja
INSERT INTO centro_custo (nome, descricao) VALUES
    ('Culto e Adoração',    'Despesas e receitas relacionadas aos cultos e ministério de louvor'),
    ('Missões',             'Apoio a missionários, viagens e projetos missionários'),
    ('Jovens',              'Eventos, retiros e atividades do ministério jovem'),
    ('Crianças',            'Escola bíblica infantil e eventos para crianças'),
    ('Ação Social',         'Projetos sociais, cestas básicas e apoio à comunidade'),
    ('Administração',       'Contas fixas, manutenção e despesas administrativas gerais'),
    ('Obras e Reformas',    'Construção, reforma e manutenção do templo'),
    ('Comunicação',         'Redes sociais, transmissão ao vivo e materiais gráficos'),
    ('Geral',               'Lançamentos sem departamento específico');

-- ── Adicionar colunas à tabela de lançamentos ─────────────────────────────────
ALTER TABLE lancamento_financeiro
    ADD COLUMN centro_custo_id BIGINT,
    ADD COLUMN tipo_documento  VARCHAR(30) NOT NULL DEFAULT 'SEM_DOCUMENTO',
    ADD COLUMN numero_documento VARCHAR(60);

-- Constraint de FK para centro de custo
ALTER TABLE lancamento_financeiro
    ADD CONSTRAINT fk_lancamento_centro_custo
        FOREIGN KEY (centro_custo_id) REFERENCES centro_custo(id) ON DELETE SET NULL;

-- Índices úteis para relatórios
CREATE INDEX idx_lancamento_centro_custo ON lancamento_financeiro(centro_custo_id);
CREATE INDEX idx_lancamento_tipo_doc     ON lancamento_financeiro(tipo_documento);
