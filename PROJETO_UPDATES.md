# Atualização: Sistema de Projetos

## 📋 Resumo das Alterações

Foi implementado um sistema de **organização por Projetos** para os questionários. Agora, antes de editar ou importar um questionário, é necessário selecionar ou criar um projeto.

## 🎯 Funcionalidades Adicionadas

### 1. **Tabela de Projetos**
- Nova tabela `projetos` no banco de dados
- Campos: id, nome, descrição, criado_em, atualizado_em

### 2. **Tabela de Questionários Atualizada**
- Nova tabela `questionarios` para armazenar metadados
- Relacionamento com projetos via `projeto_id`
- Armazena o JSON completo do questionário em `data_json`

### 3. **Relacionamento Atualizado**
- `regras_fluxo` agora referencia `questionarios.id` com CASCADE DELETE

### 4. **Novo Fluxo de Edição**
```
1. Acesse /admin/editor
2. Selecione ou crie um Projeto
3. Selecione um Questionário existente do projeto
4. Edite as perguntas e regras de fluxo
5. Salve (vinculado ao projeto selecionado)
```

### 5. **Novo Fluxo de Importação**
```
1. Acesse /admin/import
2. Selecione ou crie um Projeto
3. Cole o JSON do questionário
4. Importe (será vinculado ao projeto selecionado)
5. Edite no editor
```

## 🗄️ Migração do Banco de Dados

Para aplicar as alterações no banco de dados, execute:

```bash
# Se estiver usando Drizzle Kit
npm run db:push

# Ou aplique manualmente o SQL no Supabase
# migrations/001_add_projects_and_questionnaires.sql
```

### SQL Manual (Supabase Dashboard)

1. Acesse o Supabase Dashboard > SQL Editor
2. Execute o arquivo: `migrations/001_add_projects_and_questionnaires.sql`
3. A migração criará:
   - Tabela `projetos`
   - Tabela `questionarios`
   - Atualizar `regras_fluxo` com foreign key
   - Índices para performance
   - Triggers para atualizar `atualizado_em` automaticamente

## 📦 Novos Arquivos Criados

### Schemas
- `shared/schema.ts` - Atualizado com tabelas `projetos` e `questionarios`

### Hooks
- `client/src/hooks/use-projetos.ts` - CRUD de projetos
- `client/src/hooks/use-questionarios.ts` - CRUD de questionários

### Componentes
- `client/src/components/project-questionnaire-picker.tsx` - Seletor de projeto/questionário

### Páginas Atualizadas
- `client/src/pages/admin/editor.tsx` - Inclui seleção de projeto/questionário
- `client/src/pages/admin/import.tsx` - Inclui seleção de projeto

### Store Atualizado
- `client/src/store/editor-store.ts` - Gerencia projeto e questionário selecionados

## 🎨 Interface do Usuário

### Página de Edição (/admin/editor)

**Antes de carregar questionário:**
```
┌─────────────────────────────────────┐
│  Selecionar Projeto                 │
│  [Dropdown de Projetos] [+ Novo]    │
│                                     │
│  Questionários do Projeto           │
│  ┌─────────────────────────────┐   │
│  │ ✓ Questionário 1            │   │
│  │   Versão: 1.0               │   │
│  ├─────────────────────────────┤   │
│  │ ✓ Questionário 2            │   │
│  │   Versão: 2.1               │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

**Após carregar:**
- Editor de 3 painéis como antes
- Botão "Voltar" para retornar à seleção
- Salvar vincula ao projeto selecionado

### Página de Importação (/admin/import)

**Passo 1: Selecionar Projeto**
```
┌─────────────────────────────────────┐
│  Selecionar Projeto                 │
│  [Dropdown de Projetos] [+ Novo]    │
│                                     │
│  [Continuar com este Projeto]       │
└─────────────────────────────────────┘
```

**Passo 2: Colar JSON**
- Campo de texto para JSON
- Botões: Carregar Exemplo, Limpar, Importar

## 🔄 Compatibilidade

### Dados Existentes
Se você já tem dados na tabela `regras_fluxo`:
1. Execute a migração - ela adiciona as novas tabelas
2. Crie projetos manualmente no Supabase ou pela interface
3. Crie registros em `questionarios` para seus questionários existentes
4. Atualize `regras_fluxo.questionario_id` para referenciar os novos IDs

### Exemplo de Script de Migração de Dados
```sql
-- 1. Criar um projeto padrão
INSERT INTO projetos (id, nome, descricao)
VALUES ('default-project-id', 'Projeto Legado', 'Questionários importados anteriormente');

-- 2. Migrar questionários existentes (se houver lógica customizada)
-- Ajustar conforme sua estrutura atual
```

## 🧪 Testando

1. **Criar Projeto:**
   - Acesse /admin/editor
   - Clique em "+ Novo" ao lado do dropdown
   - Preencha nome e descrição
   - Confirme

2. **Importar Questionário:**
   - Acesse /admin/import
   - Selecione um projeto
   - Cole o JSON de exemplo
   - Clique em "Importar e Editar"

3. **Editar Questionário:**
   - Acesse /admin/editor
   - Selecione um projeto
   - Selecione um questionário
   - Edite normalmente
   - Salve

## ⚠️ Notas Importantes

1. **Foreign Keys**: Deletar um projeto remove todos os questionários associados (CASCADE)
2. **Validação**: O sistema valida que um projeto está selecionado antes de salvar
3. **Timestamps**: `criado_em` e `atualizado_em` são gerenciados automaticamente
4. **Índices**: Foram criados índices para melhorar performance de consultas

## 🚀 Próximos Passos Sugeridos

- [ ] Adicionar filtros e busca na lista de projetos
- [ ] Implementar edição de projetos (nome, descrição)
- [ ] Adicionar estatísticas por projeto (quantidade de questionários)
- [ ] Implementar duplicação de questionários entre projetos
- [ ] Adicionar permissões de acesso por projeto
- [ ] Criar dashboard com visualização de todos os projetos

## 📚 Referências

- Schemas: `shared/schema.ts`
- Hooks: `client/src/hooks/use-projetos.ts` e `use-questionarios.ts`
- Componente: `client/src/components/project-questionnaire-picker.tsx`
- Migração SQL: `migrations/001_add_projects_and_questionnaires.sql`
