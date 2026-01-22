import { useState } from "react";
import { useEditorStore } from "@/store/editor-store";
import { RegraFluxo } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { GitBranch, Plus, X, ArrowRight, StopCircle, Eye } from "lucide-react";
import { useForm, Controller } from "react-hook-form";

export function FlowRulesPanel() {
  const { 
    questionario, 
    activeQuestionId, 
    regrasFluxo, 
    addRegraFluxo, 
    deleteRegraFluxo 
  } = useEditorStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const activeRules = regrasFluxo.filter(r => r.origemPerguntaId === activeQuestionId);

  if (!activeQuestionId || !questionario) return null;

  return (
    <div className="h-full flex flex-col border-l bg-muted/10">
      <div className="p-4 border-b bg-card flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-primary" />
            Regras de Fluxo
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Lógica para Pergunta {activeQuestionId}
          </p>
        </div>
        <Button size="sm" onClick={() => setIsDialogOpen(true)} className="bg-primary shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-1" /> Nova Regra
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        {activeRules.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border border-dashed">
            <GitBranch className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhuma regra definida.</p>
            <p className="text-xs mt-1">Esta pergunta segue o fluxo normal.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeRules.map((rule) => (
              <RuleCard 
                key={rule.id} 
                rule={rule} 
                onDelete={() => deleteRegraFluxo(rule.id)} 
              />
            ))}
          </div>
        )}
      </ScrollArea>

      <AddRuleDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        onSubmit={addRegraFluxo}
        currentQuestionId={activeQuestionId}
        questions={questionario.perguntas}
      />
    </div>
  );
}

function RuleCard({ rule, onDelete }: { rule: RegraFluxo; onDelete: () => void }) {
  const typeColors = {
    SALTO: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100",
    EXIBIR: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
    ENCERRAR: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
  };

  const typeIcons = {
    SALTO: ArrowRight,
    EXIBIR: Eye,
    ENCERRAR: StopCircle,
  };

  const Icon = typeIcons[rule.tipo as keyof typeof typeIcons] || ArrowRight;

  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${typeColors[rule.tipo as keyof typeof typeColors].split(' ')[0]}`} />
      <CardContent className="p-4 pl-5">
        <div className="flex justify-between items-start mb-2">
          <Badge variant="outline" className={`${typeColors[rule.tipo as keyof typeof typeColors]} border-transparent`}>
            <Icon className="w-3 h-3 mr-1" />
            {rule.tipo}
          </Badge>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6 text-muted-foreground hover:text-destructive -mr-2 -mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={onDelete}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
        
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Condição</p>
          <div className="text-sm font-mono bg-muted p-1.5 rounded text-foreground">
            {JSON.stringify(rule.condicao)}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 text-sm">
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
          <span className="font-medium text-foreground">
            {rule.tipo === 'ENCERRAR' 
              ? 'Finalizar Questionário' 
              : `Ir para: ${rule.destino}`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

interface AddRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (rule: Omit<RegraFluxo, "id">) => Promise<void>;
  currentQuestionId: string;
  questions: any[];
}

function AddRuleDialog({ open, onOpenChange, onSubmit, currentQuestionId, questions }: AddRuleDialogProps) {
  const { register, control, handleSubmit, watch, reset } = useForm({
    defaultValues: {
      tipo: 'SALTO',
      destino: '',
      operator: 'equal',
      value: '',
      encerrarReason: ''
    }
  });

  const ruleType = watch('tipo');

  const onFormSubmit = async (data: any) => {
    const condicao = {
      operator: data.operator,
      value: data.value
    };

    const payload: any = {
      questionarioId: "current", // Needs real ID in prod
      origemPerguntaId: currentQuestionId,
      tipo: data.tipo,
      condicao: condicao,
      destino: data.tipo === 'ENCERRAR' ? null : data.destino,
      acaoExtra: data.tipo === 'ENCERRAR' ? { reason: data.encerrarReason } : null
    };

    await onSubmit(payload);
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Regra de Fluxo</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Tipo de Ação</Label>
            <Controller
              control={control}
              name="tipo"
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="SALTO">Pular Para (SALTO)</SelectItem>
                    <SelectItem value="EXIBIR">Exibir Pergunta (EXIBIR)</SelectItem>
                    <SelectItem value="ENCERRAR">Finalizar Questionário (ENCERRAR)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="p-4 bg-muted/30 rounded-lg space-y-3 border">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Se a resposta for...</p>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <Controller
                  control={control}
                  name="operator"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="equal">Igual a</SelectItem>
                        <SelectItem value="not_equal">Diferente de</SelectItem>
                        <SelectItem value="contains">Contém</SelectItem>
                        <SelectItem value="greater">Maior que</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="col-span-2">
                <Input {...register('value')} placeholder="Valor para comparar" className="bg-background" />
              </div>
            </div>
          </div>

          {ruleType !== 'ENCERRAR' ? (
            <div className="space-y-2">
              <Label>Pergunta de Destino</Label>
              <Controller
                control={control}
                name="destino"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Selecione a pergunta..." />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      {questions.map(q => (
                        <SelectItem key={q.id} value={q.id} disabled={q.id === currentQuestionId}>
                          {q.id} - {q.texto?.substring(0, 30)}...
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Motivo do Encerramento (Nota Interna)</Label>
              <Input {...register('encerrarReason')} placeholder="ex: Desclassificado por idade" className="bg-background" />
            </div>
          )}

          <DialogFooter>
            <Button type="submit">Salvar Regra</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
