import { useEffect } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { QuestionListPanel } from "@/components/question-list-panel";
import { QuestionEditorPanel } from "@/components/question-editor-panel";
import { FlowRulesPanel } from "@/components/flow-rules-panel";
import { useEditorStore } from "@/store/editor-store";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EditorPage() {
  const { questionario, createNewQuestionnaire, fetchRegrasFluxo, saveToSupabase, isLoading } = useEditorStore();
  const { toast } = useToast();

  useEffect(() => {
    fetchRegrasFluxo();
  }, [fetchRegrasFluxo]);

  const handleSave = async () => {
    const result = await saveToSupabase();
    if (result.success) {
      toast({
        title: "Sucesso",
        description: "Questionário salvo no banco de dados.",
      });
    } else {
      toast({
        title: "Erro ao salvar",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  if (!questionario) {
    return (
      <LayoutShell title="Editor de Questões">
        <div className="flex flex-col items-center justify-center h-[calc(100vh-140px)] gap-4">
          <p className="text-muted-foreground text-lg">Nenhum questionário carregado.</p>
          <div className="flex gap-4">
            <Button onClick={createNewQuestionnaire}>
              Criar Novo Questionário
            </Button>
            <Button variant="outline" onClick={() => window.location.href = "/admin/import"}>
              Importar JSON
            </Button>
          </div>
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell title="Editor de Questões">
      <div className="flex flex-col h-[calc(100vh-140px)] w-full">
        <div className="flex justify-between items-center p-2 bg-muted/20 border-t border-b">
          <div className="flex items-center gap-2 pl-2">
            <span className="text-sm font-medium">Questionário:</span>
            <span className="text-sm text-muted-foreground">{questionario.titulo}</span>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={createNewQuestionnaire}
              size="sm"
            >
              Novo
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={isLoading}
              size="sm"
              className="gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar no Banco
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ResizablePanelGroup direction="horizontal">
            
            <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
              <QuestionListPanel />
            </ResizablePanel>
            
            <ResizableHandle />
            
            <ResizablePanel defaultSize={50} minSize={30}>
              <QuestionEditorPanel />
            </ResizablePanel>
            
            <ResizableHandle />
            
            <ResizablePanel defaultSize={30} minSize={20} maxSize={40}>
              <FlowRulesPanel />
            </ResizablePanel>
            
          </ResizablePanelGroup>
        </div>
      </div>
    </LayoutShell>
  );
}
