/**
 * Outils de l'agent WasteIQ (function calling).
 *
 * Chaque outil :
 * - Une fonction TypeScript qui interroge la base
 * - Un schéma OpenAI/Groq pour que l'agent puisse l'appeler
 */

import { query } from "./db";
import { isReadOnlyQuery } from "./db";

// ============================================================
// OUTIL 1 : query_database
// ============================================================

export function queryDatabase(sql: string): string {
  if (!isReadOnlyQuery(sql)) {
    return "❌ Erreur : seules les requêtes SELECT sont autorisées.";
  }

  try {
    const rows = query<Record<string, unknown>>(sql);

    if (rows.length === 0) {
      return "Aucun résultat trouvé.";
    }

    // Limite à 50 lignes pour éviter la surcharge du contexte LLM
    const limited = rows.slice(0, 50);
    const note = rows.length > 50 ? `\n(${rows.length} lignes au total, 50 affichées)` : "";

    // Format tabulaire lisible par le LLM
    const headers = Object.keys(limited[0]);
    let result = headers.join(" | ") + "\n";
    result += "-".repeat(result.length) + "\n";

    for (const row of limited) {
      result += headers.map((h) => String(row[h])).join(" | ") + "\n";
    }

    return result + note;
  } catch (error) {
    return `❌ Erreur SQL : ${(error as Error).message}`;
  }
}

// ============================================================
// OUTIL 2 : consulter_nomenclature
// ============================================================

export function consulterNomenclature(codeOuLibelle: string): string {
  try {
    const rows = query<{
      code_ewc: string;
      libelle: string;
      famille: string;
      dangereux: number;
      valorisable: number;
      filieres_traitement: string;
      reglementation: string;
    }>(
      `
      SELECT code_ewc, libelle, famille, dangereux, valorisable,
             filieres_traitement, reglementation
      FROM nomenclature
      WHERE code_ewc LIKE ? OR libelle LIKE ? OR famille LIKE ?
      `,
      [`%${codeOuLibelle}%`, `%${codeOuLibelle}%`, `%${codeOuLibelle}%`]
    );

    if (rows.length === 0) {
      return `Aucune entrée trouvée pour '${codeOuLibelle}'.`;
    }

    let result = "";
    for (const row of rows) {
      result += `\n📋 Code EWC : ${row.code_ewc}\n`;
      result += `   Libellé : ${row.libelle}\n`;
      result += `   Famille : ${row.famille}\n`;
      result += `   Dangereux : ${row.dangereux ? "Oui" : "Non"}\n`;
      result += `   Valorisable : ${row.valorisable ? "Oui" : "Non"}\n`;
      result += `   Filières : ${row.filieres_traitement}\n`;
      result += `   Réglementation : ${row.reglementation}\n`;
      result += "-".repeat(50);
    }
    return result;
  } catch (error) {
    return `❌ Erreur : ${(error as Error).message}`;
  }
}

// ============================================================
// OUTIL 3 : info_site
// ============================================================

export function infoSite(nomOuCodeSite: string): string {
  try {
    const rows = query<{
      code_site: string;
      nom: string;
      adresse: string;
      region: string;
      type_installation: string;
      capacite_tonnes_an: number;
      icpe_rubriques: string;
      certifications: string;
      specialites: string;
    }>(
      `
      SELECT code_site, nom, adresse, region, type_installation,
             capacite_tonnes_an, icpe_rubriques, certifications, specialites
      FROM sites
      WHERE code_site LIKE ? OR nom LIKE ?
      `,
      [`%${nomOuCodeSite}%`, `%${nomOuCodeSite}%`]
    );

    if (rows.length === 0) {
      return `Aucun site trouvé pour '${nomOuCodeSite}'.`;
    }

    let result = "";
    for (const row of rows) {
      result += `\n🏭 ${row.nom} (${row.code_site})\n`;
      result += `   Adresse : ${row.adresse}\n`;
      result += `   Région : ${row.region}\n`;
      result += `   Type : ${row.type_installation}\n`;
      result += `   Capacité : ${row.capacite_tonnes_an.toLocaleString("fr-FR")} tonnes/an\n`;
      result += `   Rubriques ICPE : ${row.icpe_rubriques}\n`;
      result += `   Certifications : ${row.certifications}\n`;
      result += `   Spécialités : ${row.specialites}\n`;
      result += "-".repeat(50);
    }
    return result;
  } catch (error) {
    return `❌ Erreur : ${(error as Error).message}`;
  }
}

// ============================================================
// OUTIL 4 : statistiques_globales
// ============================================================

export function statistiquesGlobales(): string {
  try {
    const tonnageTotal = query<{ total: number }>(
      "SELECT ROUND(SUM(tonnage), 2) AS total FROM flux_dechets"
    )[0].total;

    const tauxValo = query<{ taux: number }>(
      `SELECT ROUND(
         SUM(CASE WHEN statut_traitement = 'Valorisé' THEN tonnage ELSE 0 END) * 100.0
         / SUM(tonnage), 2
       ) AS taux FROM flux_dechets`
    )[0].taux;

    const partDang = query<{ part: number }>(
      `SELECT ROUND(
         SUM(CASE WHEN dangereux = 'Oui' THEN tonnage ELSE 0 END) * 100.0
         / SUM(tonnage), 2
       ) AS part FROM flux_dechets`
    )[0].part;

    const topSites = query<{ site: string; total: number }>(
      `SELECT site, ROUND(SUM(tonnage), 2) AS total
       FROM flux_dechets GROUP BY site
       ORDER BY total DESC LIMIT 3`
    );

    const enAttente = query<{ count: number }>(
      "SELECT COUNT(*) AS count FROM flux_dechets WHERE statut_traitement = 'En attente'"
    )[0].count;

    let result = `\n📊 KPIs WasteIQ — Vue d'ensemble\n${"=".repeat(50)}\n`;
    result += `🏋️  Tonnage total traité         : ${tonnageTotal.toLocaleString("fr-FR")} tonnes\n`;
    result += `♻️  Taux de valorisation         : ${tauxValo} %\n`;
    result += `⚠️  Part de déchets dangereux    : ${partDang} %\n`;
    result += `⏳ Flux en attente de traitement : ${enAttente}\n\n`;
    result += `🏆 Top 3 sites par tonnage :\n`;
    topSites.forEach((s, i) => {
      result += `   ${i + 1}. ${s.site} : ${s.total.toLocaleString("fr-FR")} tonnes\n`;
    });

    return result;
  } catch (error) {
    return `❌ Erreur : ${(error as Error).message}`;
  }
}

// ============================================================
// SCHÉMAS DES OUTILS (format OpenAI/Groq function calling)
// ============================================================

export const TOOLS_SCHEMA = [
  {
    type: "function" as const,
    function: {
      name: "query_database",
      description:
        "Exécute une requête SQL en lecture seule sur la base WasteIQ. " +
        "À utiliser pour toute question chiffrée sur les flux de déchets : " +
        "tonnages, comptages, agrégations par site/région/type/date, etc.",
      parameters: {
        type: "object",
        properties: {
          sql_query: {
            type: "string",
            description: "Requête SQL SELECT valide (SQLite)",
          },
        },
        required: ["sql_query"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "consulter_nomenclature",
      description:
        "Recherche dans la nomenclature européenne EWC. " +
        "À utiliser pour les questions sur les codes EWC, la dangerosité, " +
        "les filières de traitement réglementaires ou la conformité.",
      parameters: {
        type: "object",
        properties: {
          code_ou_libelle: {
            type: "string",
            description: "Code EWC (ex: '20 03 01') ou mot-clé (ex: 'huile')",
          },
        },
        required: ["code_ou_libelle"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "info_site",
      description:
        "Récupère les informations détaillées d'un site Veolia : " +
        "capacité, certifications, spécialités, rubriques ICPE.",
      parameters: {
        type: "object",
        properties: {
          nom_ou_code_site: {
            type: "string",
            description: "Nom (ex: 'Aubervilliers') ou code (ex: 'AUB93')",
          },
        },
        required: ["nom_ou_code_site"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "statistiques_globales",
      description:
        "Retourne les KPIs globaux : tonnage total, taux de valorisation, " +
        "part de déchets dangereux, top 3 sites, flux en attente.",
      parameters: {
        type: "object",
        properties: {},
      },
    },
  },
];

// ============================================================
// EXÉCUTEUR D'OUTIL (utilisé par la route /api/chat)
// ============================================================

export function executerOutil(
  nomOutil: string,
  args: Record<string, string>
): string {
  switch (nomOutil) {
    case "query_database":
      return queryDatabase(args.sql_query);
    case "consulter_nomenclature":
      return consulterNomenclature(args.code_ou_libelle);
    case "info_site":
      return infoSite(args.nom_ou_code_site);
    case "statistiques_globales":
      return statistiquesGlobales();
    default:
      return `❌ Outil inconnu : ${nomOutil}`;
  }
}