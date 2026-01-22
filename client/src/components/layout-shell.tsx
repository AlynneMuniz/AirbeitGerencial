import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, FileText, Settings, Database } from "lucide-react";
import { Link, useLocation } from "wouter";

interface LayoutShellProps {
  children: React.ReactNode;
  title?: string;
}

export function LayoutShell({ children, title }: LayoutShellProps) {
  const { signOut, session } = useAuth();
  const [location] = useLocation();

  if (!session) return null; // Or loading spinner

  const navItems = [
    { href: "/admin", label: "Painel", icon: LayoutDashboard },
    { href: "/admin/import", label: "Importar", icon: Database },
    { href: "/admin/report", label: "Relatório", icon: FileText },
    { href: "/admin/editor", label: "Editor", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground">
      <header className="border-b bg-card px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/20">
              F
            </div>
            <h1 className="text-xl font-display font-bold text-foreground tracking-tight">FlowBuilder</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <div className={`
                    flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer
                    ${isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"}
                  `}>
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground hidden sm:block">
            {session.user.email}
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="text-destructive hover:text-destructive hover:bg-destructive/10">
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        {title && (
          <div className="px-8 pt-8 pb-4">
            <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
