"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, AlertTriangle, Recycle, Shield, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ClassificationResult {
  code_ewc: string;
  libelle: string;
  famille: string;
  dangereux: boolean;
  valorisable: boolean;
  filiere_recommandee: string;
  reglementation: string;
  confiance: number;
  justification: string;
  error?: string;
}

const EXAMPLES = [
  "Bidon de 200L d'huile moteur usagee",
  "Palette de cartons d'emballage propres",
  "Vieux ordinateurs et ecrans a recycler",
  "Futs de solvants chlores industriels",
  "Dechets alimentaires de cantine",
  "Plaques d'amiante d'un chantier",
];

export default function ClassifyPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);

  const classify = async (description: string) => {
    setInput(description);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Erreur de connexion" } as ClassificationResult);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Classification IA des dechets
        </h1>
        <p className="text-muted-foreground">
          Decrivez un dechet et l'IA identifie son code EWC, sa dangerosite et la filiere de traitement.
        </p>
      </motion.div>

      {/* Input */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && input.trim() && classify(input.trim())}
              placeholder="Decrivez le dechet (ex: bidon d'huile moteur usagee)..."
              className="flex-1"
            />
            <Button
              onClick={() => classify(input.trim())}
              disabled={loading || !input.trim()}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileSearch className="w-4 h-4" />
              )}
              <span className="ml-2">Classifier</span>
            </Button>
          </div>

          {/* Exemples */}
          <div className="flex flex-wrap gap-2 mt-4">
            {EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => classify(ex)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-card hover:bg-muted transition-colors text-xs"
              >
                <Sparkles className="w-3 h-3 text-emerald-500" />
                {ex}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center py-12"
        >
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Analyse en cours...</p>
          </div>
        </motion.div>
      )}

      {/* Resultat */}
      <AnimatePresence>
        {result && !loading && !result.error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Code EWC */}
            <Card className="md:col-span-2">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Code EWC identifie</p>
                    <p className="text-4xl font-bold text-emerald-500">{result.code_ewc}</p>
                    <p className="text-sm text-muted-foreground mt-1">{result.libelle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={cn(
                      "text-sm px-3 py-1",
                      result.dangereux
                        ? "bg-red-500/20 text-red-400 border-red-500/30"
                        : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    )}>
                      {result.dangereux ? "Dangereux" : "Non dangereux"}
                    </Badge>
                    <Badge className={cn(
                      "text-sm px-3 py-1",
                      result.valorisable
                        ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                        : "bg-orange-500/20 text-orange-400 border-orange-500/30"
                    )}>
                      {result.valorisable ? "Valorisable" : "Non valorisable"}
                    </Badge>
                  </div>
                </div>

                {/* Barre de confiance */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Confiance</span>
                    <span>{Math.round((result.confiance || 0) * 100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(result.confiance || 0) * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dangerosite */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Dangerosite
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold mb-1">
                  {result.dangereux ? "Oui" : "Non"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Famille : {result.famille}
                </p>
              </CardContent>
            </Card>

            {/* Filiere */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Recycle className="w-4 h-4 text-blue-500" />
                  Filiere recommandee
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold mb-1">{result.filiere_recommandee}</p>
                <p className="text-xs text-muted-foreground">
                  {result.valorisable ? "Dechet valorisable" : "Elimination requise"}
                </p>
              </CardContent>
            </Card>

            {/* Reglementation */}
            <Card className="md:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-500" />
                  Reglementation applicable
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-2">{result.reglementation}</p>
                <p className="text-xs text-muted-foreground italic">{result.justification}</p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Erreur */}
      {result?.error && (
        <Card className="border-red-500/30">
          <CardContent className="pt-6 text-center text-red-400">
            Erreur : {result.error}
          </CardContent>
        </Card>
      )}
    </div>
  );
}