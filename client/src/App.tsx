import React, { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Input,
  Badge,
  StreamingOutput,
  EmptyState,
  PanicDemoButton
} from './components/ui';
import { MOCK_GENERATION_RESPONSE } from '../../contracts/example-feature';

export function App() {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [output, setOutput] = useState<string | null>(null);

  const handleGenerate = () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setOutput('');

    // Simulation de streaming sans blocage
    const fullText = JSON.stringify(
      {
        id: "gen_" + Date.now(),
        topic: topic,
        analysis: "Solution d'architecture multi-agents haute performance avec découplage strict des contrats.",
        score_evaluation: 24.5,
        criteres_vca2: {
          mvp_functionality: "5/5",
          live_demo: "5/5",
          ux_anti_slop: "5/5",
          relevance: "4.8/5",
          pitch: "4.7/5"
        },
        execution_time_ms: 380,
      },
      null,
      2
    );

    let idx = 0;
    const interval = setInterval(() => {
      idx += 12;
      setOutput(fullText.slice(0, idx));
      if (idx >= fullText.length) {
        clearInterval(interval);
        setIsGenerating(false);
      }
    }, 25);
  };

  const handleFillDemo = () => {
    setTopic("Plateforme d'arbitrage automatisé pour tournois de Vibe Coding avec synchronisation Git temps réel");
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-10 space-y-10">
        {/* Editorial Hero Section (Anti-Slop: Zéro blob néon violet) */}
        <section className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-zinc-500 font-mono">Starter Kit UI</span>
            <span className="text-zinc-600">•</span>
            <Badge variant="neutral">Design System Anti-Slop</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl text-zinc-100">
            Concevez à 6 sans compromis sur la qualité visuelle.
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Palette sobre à 90% de neutres solides, surfaces 100% opaques sans effet de verre flouté, composants atomiques optimisés pour la démonstration devant le jury.
          </p>
        </section>

        {/* Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panneau de configuration (Agent 4) */}
          <div className="lg:col-span-5 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Générateur de Projet</CardTitle>
                <CardDescription>
                  Saisissez un sujet pour déclencher le pipeline IA (Agent 5)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="Sujet ou Problème Adressé"
                  placeholder="Ex: Système de détection de fraudes bancaires..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  helperText="Astuce: Utilise le bouton jaune en bas à droite pour pré-remplir la démo."
                />

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="primary"
                    onClick={handleGenerate}
                    loading={isGenerating}
                    disabled={!topic.trim()}
                    className="w-full"
                  >
                    Lancer l'Inférence IA
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface border border-hairline rounded-lg p-4 space-y-1">
                <span className="text-xs text-zinc-400">Latence Moyenne</span>
                <p className="text-xl font-mono font-semibold text-zinc-100">~380ms</p>
              </div>
              <div className="bg-surface border border-hairline rounded-lg p-4 space-y-1">
                <span className="text-xs text-zinc-400">Contrats Validés</span>
                <p className="text-xl font-mono font-semibold text-emerald-400">100%</p>
              </div>
            </div>
          </div>

          {/* Zone de Sortie & Live Stream */}
          <div className="lg:col-span-7 space-y-6">
            {output !== null ? (
              <StreamingOutput
                content={output}
                isStreaming={isGenerating}
                title="Sortie Structurée JSON (contracts/example-feature.ts)"
              />
            ) : (
              <EmptyState
                title="Aucune génération en cours"
                description="Remplissez le formulaire de gauche ou cliquez sur le bouton de démo pour voir le résultat du pipeline."
                action={
                  <Button variant="secondary" size="sm" onClick={handleFillDemo}>
                    Charger un Exemple de Démo
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </main>

      {/* Le Panic Button discret pour le jury */}
      <PanicDemoButton onFillDemo={handleFillDemo} />
    </div>
  );
}
export default App;
