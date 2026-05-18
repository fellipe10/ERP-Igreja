-- Migração inicial — tabela de tenants no schema público
CREATE TABLE IF NOT EXISTS tenants (
    id          BIGSERIAL PRIMARY KEY,
    slug        VARCHAR(100) NOT NULL UNIQUE,
    name        VARCHAR(255) NOT NULL,
    schema_name VARCHAR(100) NOT NULL UNIQUE,
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tenant de exemplo para testes
INSERT INTO tenants (slug, name, schema_name) VALUES
    ('demo', 'Igreja Demo', 'tenant_demo')
ON CONFLICT DO NOTHING;