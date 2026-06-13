/**
 * GET /api/kpi
 *
 * Renvoie tous les KPIs du dashboard WasteIQ :
 * - Métriques globales (tonnage, taux valo, dangerosité)
 * - Évolution mensuelle (12 mois)
 * - Top sites
 * - Répartition par région
 * - Répartition par statut de traitement
 */

import { NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import type {
  KPIs,
  EvolutionMensuelle,
  TopSite,
  RepartitionRegion,
  RepartitionStatut,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // === 1. MÉTRIQUES GLOBALES ===

    const tonnageTotal = queryOne<{ total: number }>(
      "SELECT ROUND(SUM(tonnage), 2) AS total FROM flux_dechets"
    )!.total;

    const tauxValo = queryOne<{ taux: number }>(
      `SELECT ROUND(
         SUM(CASE WHEN statut_traitement = 'Valorisé' THEN tonnage ELSE 0 END) * 100.0
         / SUM(tonnage), 2
       ) AS taux FROM flux_dechets`
    )!.taux;

    const partDangereux = queryOne<{ part: number }>(
      `SELECT ROUND(
         SUM(CASE WHEN dangereux = 'Oui' THEN tonnage ELSE 0 END) * 100.0
         / SUM(tonnage), 2
       ) AS part FROM flux_dechets`
    )!.part;

    const fluxEnAttente = queryOne<{ count: number }>(
      "SELECT COUNT(*) AS count FROM flux_dechets WHERE statut_traitement = 'En attente'"
    )!.count;

    const nbSites = queryOne<{ count: number }>(
      "SELECT COUNT(*) AS count FROM sites"
    )!.count;

    const nbCodesEwc = queryOne<{ count: number }>(
      "SELECT COUNT(*) AS count FROM nomenclature"
    )!.count;

    // === 2. ÉVOLUTION MENSUELLE ===

    const evolutionMensuelle = query<EvolutionMensuelle>(
      `
      SELECT
        strftime('%Y-%m', date) AS mois,
        ROUND(SUM(tonnage), 2) AS tonnage,
        ROUND(SUM(CASE WHEN statut_traitement = 'Valorisé' THEN tonnage ELSE 0 END), 2) AS valorise
      FROM flux_dechets
      GROUP BY mois
      ORDER BY mois ASC
      `
    );

    // === 3. TOP SITES ===

    const topSites = query<TopSite>(
      `
      SELECT site, ROUND(SUM(tonnage), 2) AS tonnage, region
      FROM flux_dechets
      GROUP BY site, region
      ORDER BY tonnage DESC
      LIMIT 8
      `
    );

    // === 4. RÉPARTITION RÉGIONS ===

    const repartitionRegions = query<RepartitionRegion>(
      `
      SELECT
        region,
        ROUND(SUM(tonnage), 2) AS tonnage,
        ROUND(SUM(tonnage) * 100.0 / (SELECT SUM(tonnage) FROM flux_dechets), 2) AS pourcentage
      FROM flux_dechets
      GROUP BY region
      ORDER BY tonnage DESC
      `
    );

    // === 5. RÉPARTITION STATUTS ===

    const repartitionStatuts = query<RepartitionStatut>(
      `
      SELECT
        statut_traitement AS statut,
        COUNT(*) AS count,
        ROUND(SUM(tonnage), 2) AS tonnage
      FROM flux_dechets
      GROUP BY statut_traitement
      ORDER BY count DESC
      `
    );

    // === RÉPONSE ===

    const kpis: KPIs = {
      tonnage_total: tonnageTotal,
      taux_valorisation: tauxValo,
      part_dangereux: partDangereux,
      flux_en_attente: fluxEnAttente,
      nb_sites: nbSites,
      nb_codes_ewc: nbCodesEwc,
      evolution_mensuelle: evolutionMensuelle,
      top_sites: topSites,
      repartition_regions: repartitionRegions,
      repartition_statuts: repartitionStatuts,
    };

    return NextResponse.json(kpis);
  } catch (error) {
    console.error("Erreur /api/kpi :", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}