import { useEditorStore } from "@/store/editor-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, GripVertical } from "lucide-react";

const QUESTION_TYPES = [
  "texto_livre", 
  "escolha_unica", 
  "multipla_escolha", 
  "texto_livre_ou_escolha", 
  "numero", 
  "data", 
  "informativo"
];

export function QuestionEditorPanel() {
  const { questionario, activeQuestionId, updatePergunta } = useEditorStore();
  const activeQuestion = questionario?.perguntas.find(p => p.id === activeQuestionId);

  if (!activeQuestion) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-muted/5 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <SettingsIcon className="w-8 h-8 opacity-50" />
        </div>
        <h3 className="text-lg font-medium text-foreground">Nenhuma Pergunta Selecionada</h3>
        <p className="max-w-xs mt-2 text-sm">Selecione uma pergunta na lista à esquerda para começar a editar suas propriedades.</p>
      </div>
    );
  }

  const handleUpdate = (field: string, value: any) => {
    updatePergunta(activeQuestion.id, { [field]: value });
  };

  const addOption = () => {
    const newOptions = [...(activeQuestion.opcoes || []), { valor: "", texto: "Nova Opção" }];
    handleUpdate('opcoes', newOptions);
  };

  const updateOption = (idx: number, field: 'valor' | 'texto', value: string) => {
    const newOptions = [...(activeQuestion.opcoes || [])];
    newOptions[idx] = { ...newOptions[idx], [field]: value };
    handleUpdate('opcoes', newOptions);
  };

  const removeOption = (idx: number) => {
    const newOptions = (activeQuestion.opcoes || []).filter((_, i) => i !== idx);
    handleUpdate('opcoes', newOptions);
  };

  const translateType = (type: string) => {
    const translations: Record<string, string> = {
      "texto_livre": "Texto Livre",
      "escolha_unica": "Escolha Única",
      "multipla_escolha": "Múltipla Escolha",
      "texto_livre_ou_escolha": "Texto ou Escolha",
      "numero": "Número",
      "data": "Data",
      "informativo": "Informativo"
    };
    return translations[type] || type;
  };

  return (
    <div className="h-full flex flex-col bg-card">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold font-display text-foreground">Editar Pergunta</h2>
          <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
            ID: {activeQuestion.id}
          </span>
        </div>
        
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>ID da Pergunta (slug)</Label>
            <Input 
              value={activeQuestion.id}
              onChange={(e) => handleUpdate('id', e.target.value)}
              className="font-mono text-xs bg-background"
              placeholder="ex: idade_usuario"
            />
          </div>
          <div className="space-y-2">
            <Label>Texto da Pergunta</Label>
            <Textarea 
              value={activeQuestion.texto}
              onChange={(e) => handleUpdate('texto', e.target.value)}
              className="resize-none h-24 text-base bg-background"
              placeholder="Digite sua pergunta aqui..."
            />
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select 
                value={activeQuestion.tipo} 
                onValueChange={(val) => handleUpdate('tipo', val)}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {QUESTION_TYPES.map(type => (
                    <SelectItem key={type} value={type}>
                      {translateType(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
              <div className="space-y-0.5">
                <Label>Obrigatória</Label>
                <p className="text-xs text-muted-foreground">Usuário deve responder</p>
              </div>
              <Switch 
                checked={activeQuestion.obrigatoria}
                onCheckedChange={(checked) => handleUpdate('obrigatoria', checked)}
              />
            </div>
          </div>

          <Separator />

          <Tabs defaultValue="options" className="w-full">
            <TabsList className="w-full grid grid-cols-2 mb-4">
              <TabsTrigger value="options">Opções & Configurações</TabsTrigger>
              <TabsTrigger value="json">Prévia JSON</TabsTrigger>
            </TabsList>

            <TabsContent value="options" className="space-y-6">
              {/* Conditional Options Editor */}
              {['escolha_unica', 'multipla_escolha', 'texto_livre_ou_escolha'].includes(activeQuestion.tipo) && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">Opções de Resposta</Label>
                    <Button variant="outline" size="sm" onClick={addOption} className="h-8">
                      <Plus className="w-3 h-3 mr-1" /> Adicionar Opção
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {activeQuestion.opcoes?.map((opt, idx) => (
                      <div key={idx} className="flex gap-3 items-start group">
                        <GripVertical className="w-5 h-5 text-muted-foreground mt-2.5 opacity-0 group-hover:opacity-50 cursor-move" />
                        <div className="flex-1 grid grid-cols-2 gap-2">
                          <Input 
                            value={opt.texto} 
                            onChange={(e) => updateOption(idx, 'texto', e.target.value)}
                            placeholder="Texto de Exibição"
                            className="bg-background"
                          />
                          <Input 
                            value={opt.valor} 
                            onChange={(e) => updateOption(idx, 'valor', e.target.value)}
                            placeholder="Valor"
                            className="font-mono text-xs bg-background"
                          />
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => removeOption(idx)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {(!activeQuestion.opcoes || activeQuestion.opcoes.length === 0) && (
                      <div className="text-sm text-muted-foreground italic text-center py-4 border border-dashed rounded-lg">
                        Nenhuma opção adicionada ainda.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Extra settings based on type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Texto de Ajuda (Placeholder)</Label>
                  <Input 
                    value={activeQuestion.placeholder || ''}
                    onChange={(e) => handleUpdate('placeholder', e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Máximo de Caracteres</Label>
                  <Input 
                    type="number"
                    value={activeQuestion.max_caracteres || ''}
                    onChange={(e) => handleUpdate('max_caracteres', parseInt(e.target.value) || undefined)}
                    className="bg-background"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="json">
              <div className="relative">
                <pre className="p-4 rounded-lg bg-slate-950 text-slate-50 text-xs overflow-auto h-64 font-mono border border-slate-800">
                  {JSON.stringify(activeQuestion, null, 2)}
                </pre>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
    </div>
  );
}

function SettingsIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
