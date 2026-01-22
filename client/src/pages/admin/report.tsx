import { LayoutShell } from "@/components/layout-shell";
import { useEditorStore } from "@/store/editor-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { AlertTriangle, CheckCircle } from "lucide-react";

export default function ReportPage() {
  const { questionario } = useEditorStore();

  if (!questionario) {
    return (
      <LayoutShell title="Relatório de Análise">
        <div className="container mx-auto px-8 text-center py-20">
          <p className="text-muted-foreground">Nenhum questionário carregado para análise.</p>
        </div>
      </LayoutShell>
    );
  }

  // Calculate stats
  const totalQuestions = questionario.perguntas.length;
  const typeCounts = questionario.perguntas.reduce((acc, curr) => {
    acc[curr.tipo] = (acc[curr.tipo] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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

  const chartData = Object.entries(typeCounts).map(([name, value]) => ({
    name: translateType(name),
    value
  }));

  const validationIssues: string[] = [];
  // Basic validation checks
  const ids = new Set();
  questionario.perguntas.forEach(p => {
    if (ids.has(p.id)) validationIssues.push(`ID duplicado encontrado: ${p.id}`);
    ids.add(p.id);
    if (!p.texto) validationIssues.push(`Pergunta ${p.id} está sem texto.`);
    if (['escolha_unica', 'multipla_escolha'].includes(p.tipo) && (!p.opcoes || p.opcoes.length === 0)) {
      validationIssues.push(`Pergunta ${p.id} (${translateType(p.tipo)}) não possui opções.`);
    }
  });

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <LayoutShell title="Relatório e Análise">
      <div className="container mx-auto px-8 pb-8 space-y-6">
        
        {/* Validation Status */}
        <Card className={validationIssues.length ? "border-amber-200 bg-amber-50 dark:bg-amber-900/20" : "border-green-200 bg-green-50 dark:bg-green-900/20"}>
          <CardHeader className="flex flex-row items-center gap-4">
            {validationIssues.length ? (
              <div className="bg-amber-100 p-2 rounded-full"><AlertTriangle className="h-6 w-6 text-amber-600" /></div>
            ) : (
              <div className="bg-green-100 p-2 rounded-full"><CheckCircle className="h-6 w-6 text-green-600" /></div>
            )}
            <div>
              <CardTitle className="text-lg">
                {validationIssues.length ? "Problemas Detectados" : "Estrutura Válida"}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {validationIssues.length ? "Por favor, resolva os seguintes avisos." : "A estrutura do questionário parece saudável."}
              </p>
            </div>
          </CardHeader>
          {validationIssues.length > 0 && (
            <CardContent>
              <ul className="list-disc list-inside text-sm text-amber-800 dark:text-amber-200">
                {validationIssues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            </CardContent>
          )}
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Distribuição por Tipo</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detalhes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Título</span>
                  <span className="font-medium">{questionario.titulo}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Versão</span>
                  <span className="font-medium">{questionario.versao}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Total de Perguntas</span>
                  <span className="font-medium">{totalQuestions}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Tempo Estimado</span>
                  <span className="font-medium">~{Math.ceil(totalQuestions * 0.5)} min</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </LayoutShell>
  );
}
