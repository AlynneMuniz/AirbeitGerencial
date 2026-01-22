import { useState } from "react";
import { useProjetos, useCreateProjeto } from "@/hooks/use-projetos";
import { useQuestionariosByProjeto } from "@/hooks/use-questionarios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, FolderOpen, FileText, Calendar } from "lucide-react";
import { Projeto, QuestionarioDB } from "@shared/schema";
import { format } from "date-fns";

interface ProjectQuestionnairePickerProps {
  onSelect: (projetoId: string, questionarioId: string | null) => void;
  mode: "edit" | "import"; // edit = select existing questionnaire, import = select project only
}

export function ProjectQuestionnairePicker({
  onSelect,
  mode,
}: ProjectQuestionnairePickerProps) {
  const [selectedProjetoId, setSelectedProjetoId] = useState<string | null>(null);
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");

  const { data: projetos, isLoading: loadingProjetos } = useProjetos();
  const { data: questionarios, isLoading: loadingQuestionarios } =
    useQuestionariosByProjeto(selectedProjetoId);
  const createProjeto = useCreateProjeto();

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;

    try {
      const novoProjeto = await createProjeto.mutateAsync({
        nome: newProjectName,
        descricao: newProjectDesc || undefined,
      });
      setSelectedProjetoId(novoProjeto.id);
      setShowNewProjectDialog(false);
      setNewProjectName("");
      setNewProjectDesc("");
    } catch (error) {
      console.error("Erro ao criar projeto:", error);
    }
  };

  const handleSelectQuestionario = (questionarioId: string) => {
    if (!selectedProjetoId) return;
    onSelect(selectedProjetoId, questionarioId);
  };

  const handleContinueWithProject = () => {
    if (!selectedProjetoId) return;
    onSelect(selectedProjetoId, null);
  };

  if (loadingProjetos) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Project Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            Selecionar Projeto
          </CardTitle>
          <CardDescription>
            {mode === "edit"
              ? "Escolha o projeto e o questionário que deseja editar"
              : "Escolha o projeto para associar este questionário"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Select
                value={selectedProjetoId || ""}
                onValueChange={setSelectedProjetoId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um projeto..." />
                </SelectTrigger>
                <SelectContent>
                  {projetos?.map((projeto) => (
                    <SelectItem key={projeto.id} value={projeto.id}>
                      {projeto.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowNewProjectDialog(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo
            </Button>
          </div>

          {selectedProjetoId && projetos && (
            <div className="p-3 bg-muted/50 rounded-md text-sm">
              <p className="font-medium">
                {projetos.find((p) => p.id === selectedProjetoId)?.nome}
              </p>
              {projetos.find((p) => p.id === selectedProjetoId)?.descricao && (
                <p className="text-muted-foreground mt-1">
                  {projetos.find((p) => p.id === selectedProjetoId)?.descricao}
                </p>
              )}
            </div>
          )}

          {mode === "import" && selectedProjetoId && (
            <Button onClick={handleContinueWithProject} className="w-full">
              Continuar com este Projeto
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Questionnaire Selection (only in edit mode) */}
      {mode === "edit" && selectedProjetoId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Questionários do Projeto
            </CardTitle>
            <CardDescription>
              Selecione o questionário que deseja editar
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingQuestionarios ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : questionarios && questionarios.length > 0 ? (
              <div className="grid gap-2">
                {questionarios.map((q) => (
                  <Button
                    key={q.id}
                    variant="outline"
                    onClick={() => handleSelectQuestionario(q.id)}
                    className="h-auto p-4 justify-start text-left"
                  >
                    <div className="flex-1">
                      <div className="font-medium">{q.titulo}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                        <span>Versão: {q.versao}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(q.atualizadoEm), "dd/MM/yyyy HH:mm")}
                        </span>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum questionário encontrado neste projeto</p>
                <p className="text-sm mt-1">
                  Use a opção "Importar" para adicionar um novo questionário
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* New Project Dialog */}
      <Dialog open={showNewProjectDialog} onOpenChange={setShowNewProjectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Projeto</DialogTitle>
            <DialogDescription>
              Crie um novo projeto para organizar seus questionários
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome do Projeto *</Label>
              <Input
                id="nome"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Ex: Pesquisa de Satisfação 2024"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição (opcional)</Label>
              <Textarea
                id="descricao"
                value={newProjectDesc}
                onChange={(e) => setNewProjectDesc(e.target.value)}
                placeholder="Descreva o objetivo deste projeto..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewProjectDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateProject}
              disabled={!newProjectName.trim() || createProjeto.isPending}
            >
              {createProjeto.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Criar Projeto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
