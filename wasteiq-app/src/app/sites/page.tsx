"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Factory, Award, Scale, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SiteData {
  code_site: string;
  nom: string;
  adresse: string;
  region: string;
  type_installation: string;
  capacite_tonnes_an: number;
  certifications: string;
  specialites: string;
  latitude: number;
  longitude: number;
  tonnage_total: number;
}

export default function SitesPage() {
  const [sites, setSites] = useState<SiteData[]>([]);
  const [selected, setSelected] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sites")
      .then((r) => r.json())
      .then((data) => {
        setSites(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const maxTonnage = Math.max(...sites.map((s) => s.tonnage_total), 1);

  return (
    <div className="container mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Sites Veolia en France
        </h1>
        <p className="text-muted-foreground">
          8 sites de traitement et valorisation des dechets industriels
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des sites */}
        <div className="lg:col-span-2 space-y-3">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />
              ))
            : sites.map((site, i) => (
                <motion.div
                  key={site.code_site}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-lg",
                      selected?.code_site === site.code_site
                        ? "ring-2 ring-emerald-500"
                        : ""
                    )}
                    onClick={() => setSelected(site)}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                              <Factory className="w-4 h-4 text-emerald-500" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-sm">{site.nom}</h3>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {site.adresse} - {site.region}
                              </p>
                            </div>
                          </div>

                          <p className="text-xs text-muted-foreground mb-3">
                            {site.type_installation}
                          </p>

                          {/* Barre de tonnage */}
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${(site.tonnage_total / maxTonnage) * 100}%`,
                                }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="h-full bg-emerald-500 rounded-full"
                              />
                            </div>
                            <span className="text-xs font-medium min-w-[80px] text-right">
                              {site.tonnage_total.toLocaleString("fr-FR")} t
                            </span>
                          </div>

                          {/* Specialites */}
                          <div className="flex flex-wrap gap-1 mt-3">
                            {site.specialites.split(" | ").map((spec) => (
                              <Badge
                                key={spec}
                                variant="outline"
                                className="text-[10px] px-2 py-0"
                              >
                                {spec}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <ChevronRight
                          className={cn(
                            "w-5 h-5 text-muted-foreground transition-transform",
                            selected?.code_site === site.code_site
                              ? "rotate-90 text-emerald-500"
                              : ""
                          )}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
        </div>

        {/* Detail du site selectionne */}
        <div className="lg:col-span-1">
          {selected ? (
            <motion.div
              key={selected.code_site}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-20 space-y-4"
            >
              <Card className="border-emerald-500/30">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Factory className="w-5 h-5 text-emerald-500" />
                    {selected.nom}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Adresse</p>
                    <p className="text-sm font-medium">{selected.adresse}</p>
                    <p className="text-sm text-muted-foreground">{selected.region}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Type d installation</p>
                    <p className="text-sm font-medium">{selected.type_installation}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-muted">
                      <Scale className="w-4 h-4 text-emerald-500 mb-1" />
                      <p className="text-lg font-bold">
                        {selected.capacite_tonnes_an.toLocaleString("fr-FR")}
                      </p>
                      <p className="text-[10px] text-muted-foreground">tonnes/an capacite</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted">
                      <Scale className="w-4 h-4 text-blue-500 mb-1" />
                      <p className="text-lg font-bold">
                        {selected.tonnage_total.toLocaleString("fr-FR")}
                      </p>
                      <p className="text-[10px] text-muted-foreground">tonnes traitees</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Award className="w-3 h-3" /> Certifications
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {selected.certifications.split(" | ").map((cert) => (
                        <Badge key={cert} className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                          {cert}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Specialites</p>
                    <div className="flex flex-wrap gap-1">
                      {selected.specialites.split(" | ").map((spec) => (
                        <Badge key={spec} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Taux utilisation */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Taux utilisation</span>
                      <span className="font-medium">
                        {Math.round((selected.tonnage_total / selected.capacite_tonnes_an) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.min(
                            (selected.tonnage_total / selected.capacite_tonnes_an) * 100,
                            100
                          )}%`,
                        }}
                        transition={{ duration: 1 }}
                        className={cn(
                          "h-full rounded-full",
                          (selected.tonnage_total / selected.capacite_tonnes_an) > 0.8
                            ? "bg-red-500"
                            : "bg-emerald-500"
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="pt-6 text-center text-muted-foreground">
                <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Selectionnez un site pour voir ses details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}