import { create } from 'zustand';
import { Questionario, Pergunta, RegraFluxo, questionarioSchema } from "@shared/schema";
import { supabase } from "@/lib/supabase";
import { z } from 'zod';

interface EditorState {
  projetoId: string | null;
  questionarioId: string | null;
  questionario: Questionario | null;
  regrasFluxo: RegraFluxo[];
  activeQuestionId: string | null;
  isLoading: boolean;
  
  // Actions
  setProjetoId: (id: string | null) => void;
  setQuestionarioId: (id: string | null) => void;
  setQuestionario: (q: Questionario) => void;
  loadQuestionarioFromDB: (questionarioId: string) => Promise<{ success: boolean; error?: string }>;
  importQuestionarioJson: (json: string) => Promise<{ success: boolean; error?: string }>;
  setActiveQuestionId: (id: string | null) => void;
  updatePergunta: (id: string, updates: Partial<Pergunta>) => void;
  addPergunta: () => void;
  createNewQuestionnaire: () => void;
  duplicatePergunta: (id: string) => void;
  movePergunta: (id: string, direction: 'up' | 'down') => void;
  
  // Flow Rules
  fetchRegrasFluxo: () => Promise<void>;
  addRegraFluxo: (regra: Omit<RegraFluxo, "id">) => Promise<void>;
  deleteRegraFluxo: (id: string) => Promise<void>;
  saveToSupabase: () => Promise<{ success: boolean; error?: string }>;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  projetoId: null,
  questionarioId: null,
  questionario: null,
  regrasFluxo: [],
  activeQuestionId: null,
  isLoading: false,

  setProjetoId: (id) => set({ projetoId: id }),
  
  setQuestionarioId: (id) => set({ questionarioId: id }),
  
  setQuestionario: (q) => set({ questionario: q }),

  loadQuestionarioFromDB: async (questionarioId) => {
    set({ isLoading: true });
    try {
      if (!import.meta.env.VITE_SUPABASE_URL) {
        return { success: false, error: "Supabase not configured" };
      }

      const { data, error } = await supabase
        .from('questionarios')
        .select('*')
        .eq('id', questionarioId)
        .single();

      if (error) throw error;

      const questionario = data.data_json as Questionario;
      set({ 
        questionarioId: data.id,
        projetoId: data.projeto_id,
        questionario,
        activeQuestionId: questionario.perguntas[0]?.id || null 
      });

      // Also fetch flow rules for this questionnaire
      await get().fetchRegrasFluxo();

      return { success: true };
    } catch (e: any) {
      console.error("Failed to load questionnaire", e);
      return { success: false, error: e.message || "Unknown error" };
    } finally {
      set({ isLoading: false });
    }
  },

  importQuestionarioJson: async (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      const validated = questionarioSchema.parse(parsed);
      set({ questionario: validated, activeQuestionId: validated.perguntas[0]?.id || null });
      return { success: true };
    } catch (e) {
      if (e instanceof z.ZodError) {
        return { success: false, error: e.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ') };
      }
      return { success: false, error: "Invalid JSON format" };
    }
  },

  setActiveQuestionId: (id) => set({ activeQuestionId: id }),

  updatePergunta: (id, updates) => {
    const { questionario } = get();
    if (!questionario) return;

    const newPerguntas = questionario.perguntas.map(p => 
      p.id === id ? { ...p, ...updates } : p
    );

    set({ questionario: { ...questionario, perguntas: newPerguntas } });
  },

  addPergunta: () => {
    const { questionario } = get();
    if (!questionario) return;

    const newId = `q_${Date.now()}`;
    const newPergunta: Pergunta = {
      id: newId,
      ordem: questionario.perguntas.length + 1,
      tipo: "texto_livre",
      texto: "New Question",
      obrigatoria: false,
      opcoes: []
    };

    const newPerguntas = [...questionario.perguntas, newPergunta];
    set({ 
      questionario: { ...questionario, perguntas: newPerguntas },
      activeQuestionId: newId 
    });
  },

  createNewQuestionnaire: () => {
    const newId = `quest_${Date.now()}`;
    const firstQuestionId = `q_${Date.now()}`;
    const newQuestionnaire: Questionario = {
      id: newId,
      titulo: "Novo Questionário",
      versao: "1.0.0",
      perguntas: [
        {
          id: firstQuestionId,
          ordem: 1,
          tipo: "texto_livre",
          texto: "Primeira Pergunta",
          obrigatoria: false,
          opcoes: []
        }
      ]
    };
    set({ 
      questionario: newQuestionnaire, 
      activeQuestionId: firstQuestionId,
      regrasFluxo: [] 
    });
  },

  duplicatePergunta: (id) => {
    const { questionario } = get();
    if (!questionario) return;

    const index = questionario.perguntas.findIndex(p => p.id === id);
    if (index === -1) return;

    const original = questionario.perguntas[index];
    const newId = `${original.id}_copy_${Date.now()}`;
    const newPergunta = { ...original, id: newId, texto: `${original.texto} (Cópia)` };

    const newPerguntas = [
      ...questionario.perguntas.slice(0, index + 1),
      newPergunta,
      ...questionario.perguntas.slice(index + 1)
    ];

    set({ questionario: { ...questionario, perguntas: newPerguntas } });
  },

  movePergunta: (id, direction) => {
    const { questionario } = get();
    if (!questionario) return;

    const index = questionario.perguntas.findIndex(p => p.id === id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === questionario.perguntas.length - 1) return;

    const newPerguntas = [...questionario.perguntas];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newPerguntas[index], newPerguntas[swapIndex]] = [newPerguntas[swapIndex], newPerguntas[index]];

    set({ questionario: { ...questionario, perguntas: newPerguntas } });
  },

  fetchRegrasFluxo: async () => {
    const { questionarioId } = get();
    set({ isLoading: true });
    try {
      // Mock implementation if Supabase not configured
      if (!import.meta.env.VITE_SUPABASE_URL) {
        set({ regrasFluxo: [] });
        return;
      }

      if (!questionarioId) {
        set({ regrasFluxo: [] });
        return;
      }

      const { data, error } = await supabase
        .from('regras_fluxo')
        .select('*')
        .eq('questionario_id', questionarioId);
      
      if (error) throw error;
      set({ regrasFluxo: data || [] });
    } catch (err) {
      console.error("Failed to fetch flow rules", err);
    } finally {
      set({ isLoading: false });
    }
  },

  addRegraFluxo: async (regra) => {
    set({ isLoading: true });
    // Optimistic update
    const tempId = crypto.randomUUID();
    const newRegra = { ...regra, id: tempId };
    set(state => ({ regrasFluxo: [...state.regrasFluxo, newRegra] }));

    try {
      if (!import.meta.env.VITE_SUPABASE_URL) return; // Skip actual DB call in mock mode

      const { data, error } = await supabase
        .from('regras_fluxo')
        .insert(regra)
        .select()
        .single();

      if (error) throw error;

      // Replace temp ID with real one
      set(state => ({
        regrasFluxo: state.regrasFluxo.map(r => r.id === tempId ? data : r)
      }));
    } catch (err) {
      console.error("Failed to add rule", err);
      // Revert optimistic update
      set(state => ({
        regrasFluxo: state.regrasFluxo.filter(r => r.id !== tempId)
      }));
    } finally {
      set({ isLoading: false });
    }
  },

  deleteRegraFluxo: async (id) => {
    set(state => ({
      regrasFluxo: state.regrasFluxo.filter(r => r.id !== id)
    }));

    try {
      if (!import.meta.env.VITE_SUPABASE_URL) return;

      const { error } = await supabase
        .from('regras_fluxo')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to delete rule", err);
      // Ideally re-fetch here to ensure sync
    }
  },

  saveToSupabase: async () => {
    const { questionario, questionarioId, projetoId } = get();
    if (!questionario) return { success: false, error: "No questionnaire loaded" };
    if (!projetoId) return { success: false, error: "No project selected" };

    set({ isLoading: true });
    try {
      if (!import.meta.env.VITE_SUPABASE_URL) {
        return { success: true }; // Mock success
      }

      const payload = {
        id: questionarioId || undefined,
        projeto_id: projetoId,
        titulo: questionario.titulo,
        versao: questionario.versao,
        data_json: questionario,
        atualizado_em: new Date().toISOString()
      };

      const { data, error: qError } = await supabase
        .from('questionarios')
        .upsert(payload)
        .select()
        .single();

      if (qError) throw qError;

      // Update the store with the saved ID
      set({ questionarioId: data.id });

      return { success: true };
    } catch (err: any) {
      console.error("Failed to save to Supabase", err);
      return { success: false, error: err.message || "Unknown error" };
    } finally {
      set({ isLoading: false });
    }
  }
}));
