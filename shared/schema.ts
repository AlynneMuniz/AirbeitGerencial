import { pgTable, text, serial, integer, boolean, jsonb, uuid, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS (Mirroring Supabase structure) ===

// Projetos - Grouping for questionnaires
export const projetos = pgTable("projetos", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  descricao: text("descricao"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
  atualizadoEm: timestamp("atualizado_em").defaultNow().notNull(),
});

// Questionarios - Stores questionnaire metadata and JSON data
export const questionarios = pgTable("questionarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  projetoId: uuid("projeto_id").notNull().references(() => projetos.id, { onDelete: "cascade" }),
  titulo: text("titulo").notNull(),
  versao: text("versao").notNull(),
  dataJson: jsonb("data_json").notNull(), // The full questionnaire structure
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
  atualizadoEm: timestamp("atualizado_em").defaultNow().notNull(),
});

// We define this so we have types, even if we access via Supabase client
export const regrasFluxo = pgTable("regras_fluxo", {
  id: uuid("id").primaryKey().defaultRandom(),
  questionarioId: uuid("questionario_id").notNull().references(() => questionarios.id, { onDelete: "cascade" }),
  origemPerguntaId: text("origem_pergunta_id").notNull(), // ID inside the JSON
  tipo: text("tipo").notNull(), // SALTO, EXIBIR, ENCERRAR
  condicao: jsonb("condicao").notNull(),
  destino: text("destino"), // ID or null
  acaoExtra: jsonb("acao_extra"),
});

// === ZOD SCHEMAS FOR QUESTIONNAIRE JSON ===

export const validacaoSchema = z.object({
  tipo: z.string(),
  pergunta_referencia: z.string().optional(),
  perguntas_referencia: z.array(z.string()).optional(),
  exceto_valores: z.array(z.any()).optional(),
  mensagem_erro: z.string().optional(),
});

export const opcaoSchema = z.object({
  valor: z.string().or(z.number()),
  texto: z.string(),
});

export const perguntaSchema = z.object({
  id: z.string(),
  ordem: z.number(),
  tipo: z.enum(["texto_livre", "escolha_unica", "multipla_escolha", "texto_livre_ou_escolha", "numero", "data", "informativo"]),
  texto: z.string(),
  obrigatoria: z.boolean().default(false),
  placeholder: z.string().optional(),
  max_caracteres: z.number().optional(),
  opcoes: z.array(opcaoSchema).optional(),
  habilitar_texto_livre: z.boolean().optional(),
  validacoes: z.array(validacaoSchema).optional(),
  logica_condicional: z.any().optional(), // Legacy logic field
});

export const questionarioSchema = z.object({
  id: z.string().or(z.number()).transform(v => String(v)),
  titulo: z.string(),
  versao: z.string().or(z.number()).transform(v => String(v)),
  perguntas: z.array(perguntaSchema),
});

// === DB SCHEMAS ===
export const insertProjetoSchema = createInsertSchema(projetos);
export const insertQuestionarioSchema = createInsertSchema(questionarios);
export const insertRegraFluxoSchema = createInsertSchema(regrasFluxo);

export type Projeto = typeof projetos.$inferSelect;
export type InsertProjeto = z.infer<typeof insertProjetoSchema>;
export type QuestionarioDB = typeof questionarios.$inferSelect;
export type InsertQuestionarioDB = z.infer<typeof insertQuestionarioSchema>;
export type RegraFluxo = typeof regrasFluxo.$inferSelect;
export type InsertRegraFluxo = z.infer<typeof insertRegraFluxoSchema>;
export type Questionario = z.infer<typeof questionarioSchema>;
export type Pergunta = z.infer<typeof perguntaSchema>;
