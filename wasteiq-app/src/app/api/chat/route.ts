import { NextRequest } from "next/server";
import { groq, GROQ_MODEL } from "@/lib/groq";
import { SYSTEM_PROMPT_AGENT, SYSTEM_PROMPT_SQL } from "@/lib/prompts";
import { queryDatabase, consulterNomenclature, infoSite, statistiquesGlobales } from "@/lib/tools";

export const dynamic = "force-dynamic";

const ROUTER_PROMPT = `Tu es un routeur intelligent. Analyse la question et reponds UNIQUEMENT avec un JSON (sans markdown, sans backticks).

Determine quelle action effectuer parmi :
- "sql" : si la question necessite une requete SQL (tonnages, comptages, stats, comparaisons)
- "nomenclature" : si la question porte sur un code EWC, une reglementation, un type de dechet
- "site" : si la question porte sur un site Veolia specifique
- "kpi" : si la question demande une vue d'ensemble ou les KPIs globaux
- "general" : si c'est une question generale sur les dechets

Format de reponse JSON :
{"action": "sql", "param": "SELECT ..."}
{"action": "nomenclature", "param": "huile"}
{"action": "site", "param": "Aubervilliers"}
{"action": "kpi", "param": ""}
{"action": "general", "param": ""}

SCHEMA SQL disponible :
- flux_dechets: id_flux, date, site, code_site, region, type_dechet, code_ewc, dangereux (Oui/Non), tonnage, statut_traitement, valorisable, mode_valorisation, operateur, client_entreprise
- nomenclature: code_ewc, libelle, famille, dangereux (0/1), valorisable (0/1), filieres_traitement, reglementation
- sites: code_site, nom, adresse, region, type_installation, capacite_tonnes_an, icpe_rubriques, certifications, specialites

Reponds UNIQUEMENT avec le JSON, rien d'autre.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1]?.content || "";

    // ETAPE 1 : Router la question
    const routerResponse = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: ROUTER_PROMPT },
        { role: "user", content: lastMessage },
      ],
      temperature: 0.1,
      max_tokens: 500,
    });

    const routerText = routerResponse.choices[0].message.content || "";
    let action = "general";
    let param = "";

    try {
      const cleaned = routerText.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      action = parsed.action || "general";
      param = parsed.param || "";
    } catch {
      action = "general";
    }

    // ETAPE 2 : Executer l'action
    let toolResult = "";

    switch (action) {
      case "sql":
        toolResult = queryDatabase(param);
        break;
      case "nomenclature":
        toolResult = consulterNomenclature(param);
        break;
      case "site":
        toolResult = infoSite(param);
        break;
      case "kpi":
        toolResult = statistiquesGlobales();
        break;
      default:
        toolResult = "";
    }

    // ETAPE 3 : Formuler la reponse finale
    const contextMessage = toolResult
      ? `\n\nDonnees recuperees :\n${toolResult}`
      : "";

    const finalResponse = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT_AGENT + "\n\n" + SYSTEM_PROMPT_SQL,
        },
        ...messages,
        {
          role: "user",
          content: `Question originale : ${lastMessage}${contextMessage}\n\nReponds de maniere claire et structuree en francais. Utilise du markdown (gras, listes, tableaux) pour bien presenter les donnees.`,
        },
      ],
      temperature: 0.3,
      max_tokens: 1500,
    });

    const finalContent = finalResponse.choices[0].message.content || "Aucune reponse generee.";

    return new Response(
      JSON.stringify({
        content: finalContent,
        action_used: action,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Erreur /api/chat :", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}