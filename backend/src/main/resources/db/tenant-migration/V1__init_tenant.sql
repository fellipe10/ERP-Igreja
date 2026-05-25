-- Tabela de usuários de cada igreja (roda em cada schema de tenant)
-- Cria o enum somente se ainda não existir (PostgreSQL não suporta IF NOT EXISTS para TYPE)
DO $$ BEGIN
    CREATE TYPE perfil_enum AS ENUM ('ADMIN', 'PASTOR', 'TESOUREIRO', 'SECRETARIA', 'VOLUNTARIO');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS usuarios (
    id                    BIGSERIAL PRIMARY KEY,
    nome                  VARCHAR(255) NOT NULL,
    email                 VARCHAR(255) NOT NULL UNIQUE,
    senha                 VARCHAR(255) NOT NULL,
    perfil                perfil_enum NOT NULL DEFAULT 'VOLUNTARIO',
    ativo                 BOOLEAN NOT NULL DEFAULT TRUE,
    reset_token           VARCHAR(255),
    reset_token_expiry    TIMESTAMP,
    created_at            TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Admin padrão da igreja (senha: admin123 — trocar no onboarding)
INSERT INTO usuarios (nome, email, senha, perfil) VALUES (
    'Admin Igreja',
    'admin@igreja.com',
    '$2b$10$2.r.4BmW28KrVP7gnmKDs.Sk4f0dComuXdBtx.JUOUxgzOfCnPVe2',
    'ADMIN'
) ON CONFLICT DO NOTHING;