-- Converte a coluna perfil de enum para VARCHAR
-- Isso elimina problemas com ALTER TYPE em transações e facilita futuras alterações
ALTER TABLE usuarios
    ALTER COLUMN perfil TYPE VARCHAR(50) USING perfil::text;

ALTER TABLE usuarios
    ALTER COLUMN perfil SET DEFAULT 'MEMBRO';

-- Remove o tipo enum (não é mais necessário)
-- Nota: só funciona se não houver outros usos do tipo no schema
DROP TYPE IF EXISTS perfil_enum;
