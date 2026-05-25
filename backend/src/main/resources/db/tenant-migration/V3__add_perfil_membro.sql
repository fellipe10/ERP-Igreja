-- Adiciona o valor MEMBRO ao enum de perfis
-- NOTA: o SET DEFAULT é feito em V5 (mesma transação não permite usar valor novo)
ALTER TYPE perfil_enum ADD VALUE IF NOT EXISTS 'MEMBRO';
