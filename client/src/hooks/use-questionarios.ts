import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { QuestionarioDB, Questionario } from "@shared/schema";

export function useQuestionariosByProjeto(projetoId: string | null) {
  return useQuery<QuestionarioDB[]>({
    queryKey: ["questionarios", projetoId],
    queryFn: async () => {
      if (!projetoId) return [];

      const { data, error } = await supabase
        .from("questionarios")
        .select("*")
        .eq("projeto_id", projetoId)
        .order("atualizado_em", { ascending: false });

      if (error) throw error;
      return data as QuestionarioDB[];
    },
    enabled: !!projetoId,
  });
}

export function useQuestionario(id: string | null) {
  return useQuery<QuestionarioDB>({
    queryKey: ["questionario", id],
    queryFn: async () => {
      if (!id) throw new Error("ID is required");

      const { data, error } = await supabase
        .from("questionarios")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as QuestionarioDB;
    },
    enabled: !!id,
  });
}

export function useSaveQuestionario() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      projetoId,
      questionario,
    }: {
      id?: string;
      projetoId: string;
      questionario: Questionario;
    }) => {
      const payload = {
        id: id || undefined,
        projeto_id: projetoId,
        titulo: questionario.titulo,
        versao: questionario.versao,
        data_json: questionario,
        atualizado_em: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("questionarios")
        .upsert(payload)
        .select()
        .single();

      if (error) throw error;
      return data as QuestionarioDB;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["questionarios", data.projetoId] });
      queryClient.invalidateQueries({ queryKey: ["questionario", data.id] });
    },
  });
}

export function useDeleteQuestionario() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("questionarios")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questionarios"] });
    },
  });
}
