import React from 'react';
import { Navbar } from './components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, MockStatusBadge, GlobalTokenCounter } from './components/ui';

export function App() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-16 space-y-8 text-center flex flex-col items-center justify-center">
        <div className="space-y-3 max-w-xl">
          <Badge variant="neutral" dot>
            Vibe Coding Arena II • Lille
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl text-zinc-100">
            Espace de Travail Vierge
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Infrastructure multi-agents configurée et prête. Démarrez le développement de votre application dès le lancement officiel du hackathon samedi à 09h30 !
          </p>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <Card className="w-full text-left">
            <CardHeader>
              <CardTitle>Statut de l'Équipe</CardTitle>
              <CardDescription>
                9 postes de travail connectés et synchronisés
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-zinc-300 font-mono">
              <div className="flex items-center justify-between py-1 border-b border-hairline">
                <span>Frontend (Vite / React)</span>
                <span className="text-emerald-400 font-sans">Opérationnel</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-hairline">
                <span>Backend (Express / Node)</span>
                <span className="text-emerald-400 font-sans">Opérationnel</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-hairline">
                <span>Synchronisation Discord</span>
                <span className="text-emerald-400 font-sans">Connectée</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Git & Docker</span>
                <span className="text-emerald-400 font-sans">100% Prêts</span>
              </div>
            </CardContent>
          </Card>

          <GlobalTokenCounter />
        </div>
      </main>

      <footer className="border-t border-border py-4 px-6 bg-surface text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>Vibe Coding Arena II • Équipe de 6 Personnes • Lille</span>
        <div className="flex items-center gap-4">
          <MockStatusBadge />
          <span className="font-mono text-[11px] text-zinc-400">Environment Ready</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
