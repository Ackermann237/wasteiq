/**
 * Types TypeScript partagés pour WasteIQ.
 *
 * Centraliser les types garantit la cohérence
 * entre frontend, backend et base de données.
 */

// === FLUX DE DÉCHETS ===

export interface FluxDechet {
  id_flux: string;
  date: string;
  site: string;
  code_site: string;
  region: string;
  type_dechet: string;
  code_ewc: string;
  dangereux: "Oui" | "Non";
  tonnage: number;
  statut_traitement: StatutTraitement;
  valorisable: "Oui" | "Non";
  mode_valorisation: string | null;
  operateur: string;
  client_entreprise: string;
}

export type StatutTraitement =
  | "Traité"
  | "Valorisé"
  | "En attente"
  | "En cours"
  | "Refusé";

// === NOMENCLATURE EWC ===

export interface Nomenclature {
  code_ewc: string;
  libelle: string;
  famille: string;
  dangereux: 0 | 1;
  valorisable: 0 | 1;
  filieres_traitement: string;
  reglementation: string;
}

// === SITES VEOLIA ===

export interface Site {
  code_site: string;
  nom: string;
  adresse: string;
  region: string;
  type_installation: string;
  capacite_tonnes_an: number;
  icpe_rubriques: string;
  certifications: string;
  specialites: string;
  // Coordonnées GPS (ajoutées dynamiquement pour la carte)
  latitude?: number;
  longitude?: number;
}

// === KPIs DASHBOARD ===

export interface KPIs {
  tonnage_total: number;
  taux_valorisation: number;
  part_dangereux: number;
  flux_en_attente: number;
  nb_sites: number;
  nb_codes_ewc: number;
  evolution_mensuelle: EvolutionMensuelle[];
  top_sites: TopSite[];
  repartition_regions: RepartitionRegion[];
  repartition_statuts: RepartitionStatut[];
}

export interface EvolutionMensuelle {
  mois: string;
  tonnage: number;
  valorise: number;
}

export interface TopSite {
  site: string;
  tonnage: number;
  region: string;
}

export interface RepartitionRegion {
  region: string;
  tonnage: number;
  pourcentage: number;
}

export interface RepartitionStatut {
  statut: StatutTraitement;
  count: number;
  tonnage: number;
}

// === CLASSIFICATION IA ===

export interface ClassificationResult {
  code_ewc: string;
  libelle: string;
  famille: string;
  dangereux: boolean;
  valorisable: boolean;
  filiere_recommandee: string;
  reglementation: string;
  confiance: number;
  justification: string;
}

// === CHAT IA ===

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  toolName?: string;
  toolArgs?: Record<string, unknown>;
  timestamp: number;
}

export interface ChatStreamEvent {
  type: "token" | "tool_call" | "tool_result" | "done" | "error";
  data: string;
  toolName?: string;
}