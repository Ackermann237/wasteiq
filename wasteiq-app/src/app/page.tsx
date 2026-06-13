"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Recycle, AlertTriangle, Clock, MapPin, FileText, Scale } from "lucide-react";
import { KPICard } from "@/components/dashboard/kpi-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { RegionChart } from "@/components/dashboard/region-chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { KPIs } from "@/lib/types";

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/kpi")
      .then((r) => r.json())
      .then((data) => {
        setKpis(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="container mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-medium mb-3">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Donnees en temps reel
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">
          Plateforme Data &amp; IA{" "}
          <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
            WasteIQ
          </span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Suivi intelligent des flux de dechets industriels - Veolia Recyclage et Valorisation
        </p>
      </motion.div>

      {loading || !kpis ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <KPICard title="Tonnage total traite" value={kpis.tonnage_total} unit="tonnes" icon={Scale} colorClass="text-emerald-500" decimals={0} delay={0} />
          <KPICard title="Taux de valorisation" value={kpis.taux_valorisation} unit="%" icon={Recycle} colorClass="text-blue-500" decimals={1} trend={5.2} trendLabel="vs mois precedent" delay={0.1} />
          <KPICard title="Dechets dangereux" value={kpis.part_dangereux} unit="%" icon={AlertTriangle} colorClass="text-amber-500" decimals={1} delay={0.2} />
          <KPICard title="Flux en attente" value={kpis.flux_en_attente} icon={Clock} colorClass="text-rose-500" delay={0.3} />
          <KPICard title="Sites Veolia" value={kpis.nb_sites} icon={MapPin} colorClass="text-purple-500" delay={0.4} />
          <KPICard title="Codes EWC references" value={kpis.nb_codes_ewc} icon={FileText} colorClass="text-cyan-500" delay={0.5} />
        </div>
      )}

      {kpis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RevenueChart data={kpis.evolution_mensuelle} />
          <RegionChart data={kpis.repartition_regions} />
        </div>
      )}
    </div>
  );
}