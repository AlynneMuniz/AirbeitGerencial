import { useState } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { ProjectQuestionnairePicker } from "@/components/project-questionnaire-picker";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useEditorStore } from "@/store/editor-store";
import { useToast } from "@/hooks/use-toast";
import { Upload, AlertCircle, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function ImportPage() {
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [selectedProjetoId, setSelectedProjetoId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(true);
  
  const { importQuestionarioJson, setProjetoId } = useEditorStore();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleSelectProject = (projetoId: string, _questionarioId: string | null) => {
    setSelectedProjetoId(projetoId);
    setProjetoId(projetoId);
    setShowPicker(false);
  };

  const handleImport = async () => {
    if (!jsonInput.trim()) return;
    if (!selectedProjetoId) {
      toast({
        variant: "destructive",
        title: "Projeto não selecionado",
        description: "Você precisa selecionar um projeto antes de importar.",
      });
      return;
    }
    
    const result = await importQuestionarioJson(jsonInput);
    
    if (result.success) {
      toast({
        title: "Sucesso",
        description: "Questionário importado com sucesso.",
      });
      setLocation("/admin/editor");
    } else {
      setError(result.error || "Ocorreu um erro desconhecido");
      toast({
        variant: "destructive",
        title: "Falha na Importação",
        description: "Por favor, verifique o formato e o esquema do JSON.",
      });
    }
  };

  const loadExample = () => {
    const example = {
      id: "101",
      titulo: "Feedback do Cliente",
      versao: "1.0",
      perguntas: [
        {
          id: "q1",
          ordem: 1,
          tipo: "escolha_unica",
          texto: "Quão satisfeito você está?",
          opcoes: [
            { valor: 5, texto: "Muito Satisfeito" },
            { valor: 1, texto: "Insatisfeito" }
          ]
        },
        {
          id: "q2",
          ordem: 2,
          tipo: "texto_livre",
          texto: "Conte-nos o motivo."
        }
      ]
    };
    setJsonInput(JSON.stringify(example, null, 2));
    setError(null);
  };

  const handleBackToPicker = () => {
    setShowPicker(true);
    setSelectedProjetoId(null);
  };

  if (showPicker) {
    return (
      <LayoutShell title="Importar Questionário">
        <div className="container mx-auto max-w-5xl px-8 py-8">
          <ProjectQuestionnairePicker
            mode="import"
            onSelect={handleSelectProject}
          />
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell title="Importar Questionário">
      <div className="container mx-auto max-w-4xl px-8 pb-8">
        <Button
          variant="ghost"
          onClick={handleBackToPicker}
          className="mb-4 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Seleção de Projeto
        </Button>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Colar Definição JSON</CardTitle>
            <CardDescription>
              Importe a estrutura de um questionário para começar a editar. O JSON deve seguir o esquema especificado.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='{ "titulo": "Minha Pesquisa", ... }'
              className="font-mono text-sm min-h-[400px] bg-background"
            />
            
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Erro de Validação</AlertTitle>
                <AlertDescription className="font-mono text-xs mt-2">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={loadExample}>
                Carregar Exemplo
              </Button>
              <div className="space-x-2">
                <Button variant="ghost" onClick={() => setJsonInput("")}>Limpar</Button>
                <Button onClick={handleImport} className="bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                  <Upload className="mr-2 h-4 w-4" /> Importar e Editar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
}
