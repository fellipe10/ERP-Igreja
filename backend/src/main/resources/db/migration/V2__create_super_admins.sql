-- Super admins vivem no schema público (não pertencem a nenhuma igreja)
CREATE TABLE IF NOT EXISTS super_admins (
    id                    BIGSERIAL PRIMARY KEY,
    nome                  VARCHAR(255) NOT NULL,
    email                 VARCHAR(255) NOT NULL UNIQUE,
    senha                 VARCHAR(255) NOT NULL,
    ativo                 BOOLEAN NOT NULL DEFAULT TRUE,
    reset_token           VARCHAR(255),
    reset_token_expiry    TIMESTAMP,
    created_at            TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Super admin padrão (senha: Admin@123 — trocar em produção)
-- Hash BCrypt de "Admin@123"
INSERT INTO super_admins (nome, email, senha) VALUES (
    'Super Admin',
    'admin@erpigrejas.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.'
) ON CONFLICT DO NOTHING;