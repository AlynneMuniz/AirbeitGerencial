-- Migration: Add Projects and Questionnaires tables
-- Description: Creates the projetos and questionarios tables, and updates regras_fluxo to reference questionarios

-- Create projetos table
CREATE TABLE IF NOT EXISTS projetos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    descricao TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create questionarios table
CREATE TABLE IF NOT EXISTS questionarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    projeto_id UUID NOT NULL REFERENCES projetos(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    versao TEXT NOT NULL,
    data_json JSONB NOT NULL,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Update regras_fluxo table to add foreign key to questionarios if it exists
-- First, check if the table exists and add the constraint
DO $$
BEGIN
    -- Add foreign key constraint if regras_fluxo exists and doesn't already have the constraint
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'regras_fluxo') THEN
        -- Drop existing constraint if it exists (to make migration idempotent)
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'regras_fluxo_questionario_id_fkey' 
            AND table_name = 'regras_fluxo'
        ) THEN
            ALTER TABLE regras_fluxo DROP CONSTRAINT regras_fluxo_questionario_id_fkey;
        END IF;
        
        -- Add the foreign key constraint
        ALTER TABLE regras_fluxo 
        ADD CONSTRAINT regras_fluxo_questionario_id_fkey 
        FOREIGN KEY (questionario_id) REFERENCES questionarios(id) ON DELETE CASCADE;
    ELSE
        -- Create regras_fluxo table if it doesn't exist
        CREATE TABLE regras_fluxo (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            questionario_id UUID NOT NULL REFERENCES questionarios(id) ON DELETE CASCADE,
            origem_pergunta_id TEXT NOT NULL,
            tipo TEXT NOT NULL,
            condicao JSONB NOT NULL,
            destino TEXT,
            acao_extra JSONB
        );
    END IF;
END $$;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_questionarios_projeto_id ON questionarios(projeto_id);
CREATE INDEX IF NOT EXISTS idx_questionarios_atualizado_em ON questionarios(atualizado_em DESC);
CREATE INDEX IF NOT EXISTS idx_regras_fluxo_questionario_id ON regras_fluxo(questionario_id);
CREATE INDEX IF NOT EXISTS idx_projetos_criado_em ON projetos(criado_em DESC);

-- Add updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for auto-updating atualizado_em
DROP TRIGGER IF EXISTS update_projetos_updated_at ON projetos;
CREATE TRIGGER update_projetos_updated_at
    BEFORE UPDATE ON projetos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_questionarios_updated_at ON questionarios;
CREATE TRIGGER update_questionarios_updated_at
    BEFORE UPDATE ON questionarios
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert a default project for testing (optional)
INSERT INTO projetos (nome, descricao)
VALUES ('Projeto Padrão', 'Projeto criado automaticamente para testes')
ON CONFLICT DO NOTHING;

COMMENT ON TABLE projetos IS 'Tabela de projetos para organizar questionários';
COMMENT ON TABLE questionarios IS 'Tabela de questionários com dados JSON e metadados';
COMMENT ON COLUMN questionarios.data_json IS 'Estrutura completa do questionário em formato JSON';
