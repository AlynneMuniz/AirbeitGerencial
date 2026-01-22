import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, FileJson, Activity, GitBranch } from "lucide-react";

export default function Dashboard() {
  return (
    <LayoutShell title="Resumo">
      <div className="container mx-auto px-8 pb-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <DashboardCard
            title="Editor"
            description="Gerencie perguntas e lógica de fluxo"
            icon={GitBranch}
            href="/admin/editor"
            cta="Abrir Editor"
          />
          <DashboardCard
            title="Importar"
            description="Carregue novo JSON de questionário"
            icon={FileJson}
            href="/admin/import"
            cta="Importar Dados"
          />
          <DashboardCard
            title="Relatórios"
            description="Analise estrutura e validação"
            icon={Activity}
            href="/admin/report"
            cta="Ver Relatório"
          />
        </div>

        <div className="mt-12">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Estatísticas Rápidas</h3>
          <div className="grid gap-4 md:grid-cols-4">
            {[
              { label: "Questionários Ativos", value: "12" },
              { label: "Total de Respostas", value: "1,234" },
              { label: "Taxa de Conclusão", value: "87%" },
              { label: "Tempo Médio", value: "4m 12s" }
            ].map((stat, i) => (
              <Card key={i} className="bg-card/50 hover:bg-card transition-colors">
                <CardContent className="p-6">
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold font-display text-primary mt-2">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}

function DashboardCard({ title, description, icon: Icon, href, cta }: any) {
  return (
    <Card className="group hover:shadow-lg hover:border-primary/50 transition-all duration-300">
      <CardHeader className="space-y-1">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        <Link href={href}>
          <Button className="w-full group-hover:bg-primary group-hover:text-primary-foreground">
            {cta} <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
