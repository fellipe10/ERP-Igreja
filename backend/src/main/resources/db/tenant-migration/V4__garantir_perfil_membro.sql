-- Garante que o valor MEMBRO existe no enum (idempotente)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e
        JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'perfil_enum'
          AND e.enumlabel = 'MEMBRO'
    ) THEN
        ALTER TYPE perfil_enum ADD VALUE 'MEMBRO';
    END IF;
END $$;

-- Garante o default da coluna
ALTER TABLE usuarios ALTER COLUMN perfil SET DEFAULT 'MEMBRO';
