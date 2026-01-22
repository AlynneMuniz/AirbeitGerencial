import { useEditorStore } from "@/store/editor-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Copy, ChevronUp, ChevronDown, ListFilter, Plus } from "lucide-react";

export function QuestionListPanel() {
  const { 
    questionario, 
    activeQuestionId, 
    setActiveQuestionId, 
    addPergunta,
    duplicatePergunta,
    movePergunta
  } = useEditorStore();

  if (!questionario) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground p-4 text-center">
        No questionnaire loaded. Please import one first.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border-r bg-muted/10">
      <div className="p-4 border-b bg-card flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <ListFilter className="w-4 h-4 text-primary" />
            Perguntas ({questionario.perguntas.length})
          </h3>
          <p className="text-xs text-muted-foreground mt-1 truncate max-w-[120px]">
            {questionario.titulo} v{questionario.versao}
          </p>
        </div>
        <div className="flex gap-1">
          <Button size="icon" variant="outline" onClick={addPergunta} className="h-8 w-8" title="Adicionar Pergunta">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {questionario.perguntas.map((p, index) => (
            <div
              key={p.id}
              onClick={() => setActiveQuestionId(p.id)}
              className={`
                group relative p-3 rounded-lg border cursor-pointer transition-all duration-200
                hover:shadow-md hover:border-primary/50
                ${activeQuestionId === p.id 
                  ? "bg-primary/5 border-primary shadow-sm ring-1 ring-primary/20" 
                  : "bg-card border-border shadow-sm"}
              `}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {p.tipo === 'texto_livre' ? 'Texto Livre' : 
                       p.tipo === 'escolha_unica' ? 'Escolha Única' :
                       p.tipo === 'multipla_escolha' ? 'Múltipla Escolha' :
                       p.tipo === 'texto_livre_ou_escolha' ? 'Texto ou Escolha' :
                       p.tipo === 'numero' ? 'Número' :
                       p.tipo === 'data' ? 'Data' : 'Informativo'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate pr-6">
                    {p.texto || "Pergunta sem título"}
                  </p>
                </div>
              </div>

              {/* Hover Actions */}
              <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 hover:bg-primary/10 hover:text-primary"
                  onClick={(e) => { e.stopPropagation(); movePergunta(p.id, 'up'); }}
                  disabled={index === 0}
                >
                  <ChevronUp className="w-3 h-3" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 hover:bg-primary/10 hover:text-primary"
                  onClick={(e) => { e.stopPropagation(); movePergunta(p.id, 'down'); }}
                  disabled={index === questionario.perguntas.length - 1}
                >
                  <ChevronDown className="w-3 h-3" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 hover:bg-primary/10 hover:text-primary"
                  onClick={(e) => { e.stopPropagation(); duplicatePergunta(p.id); }}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
