# WasteIQ — Plateforme Data & IA pour la gestion des dechets industriels

> Projet portfolio Data & IA aligne sur les besoins de **Veolia Recyclage et Valorisation** — Pole Data, Aubervilliers (93)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Python](https://img.shields.io/badge/Python-3.10-yellow?logo=python)
![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-orange)
![Power BI](https://img.shields.io/badge/Power_BI-Dashboard-red?logo=powerbi)
![SQLite](https://img.shields.io/badge/SQLite-3-blue?logo=sqlite)

---

## Presentation

WasteIQ est une plateforme complete de gestion intelligente des dechets industriels qui combine :

- **Un agent IA conversationnel** capable d'interroger une base de donnees de flux de dechets en langage naturel
- **Un classifieur automatique** qui identifie les codes EWC, la dangerosite et la filiere de traitement
- **Un dashboard interactif** (React + Power BI) pour le suivi operationnel des 8 sites Veolia
- **Un pipeline de donnees** Python pour la generation, le nettoyage et le chargement des donnees

---

## Fonctionnalites

### 1. Dashboard temps reel (Next.js)
- 6 KPIs animes (tonnage, taux de valorisation, dangerosite, flux en attente)
- Graphique d'evolution mensuelle du tonnage
- Repartition geographique par region
- Dark mode avec design system shadcn/ui

### 2. Assistant IA (Groq + Llama 3.3 70B)
- Chat en langage naturel avec historique de conversation
- Architecture Router-Executor-Formatter (3 etapes)
- Interrogation SQL automatique de la base de donnees
- Consultation de la nomenclature EWC et informations des sites
- Suggestions de questions pre-definies

### 3. Classification IA des dechets
- Identification automatique du code EWC a partir d'une description textuelle
- Detection de la dangerosite et de la valorisabilite
- Recommandation de filiere de traitement
- Score de confiance et justification
- Reference reglementaire (Loi AGEC, REP, ICPE)

### 4. Gestion des sites Veolia
- Fiche detaillee de chaque site (capacite, certifications, specialites)
- Taux d'utilisation avec indicateurs visuels
- Barre de tonnage comparative entre sites

### 5. Dashboard Power BI (3 pages)
- **Vue d'ensemble** : KPIs, evolution mensuelle, repartition regionale, statuts de traitement
- **Analyse par site** : tonnage par site, taux d'utilisation, detail par type de dechet
- **Conformite et dangerosite** : suivi des dechets dangereux, referentiel reglementaire EWC

---

## Architecture technique

wasteiq/

├── agent/                  # Agent IA Python (Groq + tool calling)

│   ├── agent.py            # Orchestrateur principal

│   ├── classifier.py       # Classifieur de dechets (JSON strict)

│   ├── prompts.py          # Prompts systeme centralises

│   └── tools.py            # 4 outils : SQL, nomenclature, sites, KPIs

│

├── pipeline/               # Pipeline de donnees

│   ├── ingest.py           # Generation de 2000 flux avec Faker

│   ├── load_db.py          # Chargement SQLite (3 tables + index)

│   └── export_powerbi.py   # Export CSV pour Power BI

│

├── data/                   # Donnees

│   ├── wasteiq.db          # Base SQLite (2000 flux, 8 sites, 13 codes EWC)

│   ├── nomenclature_dechets.json

│   └── sites_veolia.json

│

├── wasteiq-app/            # Application web Next.js 16

│   ├── src/app/            # Pages (Dashboard, Chat, Classification, Sites)

│   ├── src/components/     # Composants React (KPICard, Charts, ChatMessage)

│   ├── src/lib/            # Backend (db, groq, tools, prompts, types)

│   └── data/wasteiq.db     # Base SQLite (copie)

│

├── dashboard/              # Power BI

│   └── powerbi_data/       # CSV exportes pour le modele dimensionnel

│

└── specs/                  # Documentation technique

├── cahier_des_charges.md

└── plan_de_tests.md

---

## Stack technique

| Couche | Technologies |
|--------|-------------|
| **Frontend** | Next.js 16, TypeScript, React, Tailwind CSS, shadcn/ui, Framer Motion, Recharts |
| **Backend** | Next.js API Routes, better-sqlite3 |
| **Agent IA** | Groq Cloud (Llama 3.3 70B), LangChain, Python |
| **Base de donnees** | SQLite (modele dimensionnel : 1 table de faits + 3 dimensions) |
| **BI** | Power BI Desktop (DAX, modele en etoile) |
| **Donnees** | Faker (generation), Pandas (transformation) |

---

## Modele de donnees

### Schema en etoile
dim_nomenclature ──── fait_flux_dechets ──── dim_calendrier

(13 codes EWC)      (2000 flux)          (366 jours)

│

dim_sites

(8 sites)

### Tables

| Table | Lignes | Description |
|-------|--------|-------------|
| `fait_flux_dechets` | 2 000 | Flux de dechets avec tonnage, type, statut, operateur |
| `dim_nomenclature` | 13 | Codes EWC officiels avec reglementation |
| `dim_sites` | 8 | Sites Veolia avec capacite et certifications |
| `dim_calendrier` | 366 | Table de dates pour analyse temporelle |

---

## Installation et lancement

### Prerequisites
- Python 3.10+
- Node.js 18+
- Power BI Desktop (optionnel)
- Cle API Groq gratuite : https://console.groq.com

### 1. Agent Python

```bash
cd wasteiq
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Generer les donnees
python pipeline/ingest.py
python pipeline/load_db.py

# Tester l'agent
python -m agent.classifier
python -m agent.tools
```

### 2. Application web Next.js

```bash
cd wasteiq-app
npm install
cp .env.example .env.local     # Ajouter GROQ_API_KEY

npm run dev
# Ouvrir http://localhost:3000
```

### 3. Power BI

```bash
cd wasteiq
python dashboard/powerbi_data/export_powerbi.py
# Importer les CSV dans Power BI Desktop
```

---

## Mesures DAX cles

```dax
Tonnage Total = SUM(fait_flux_dechets[tonnage])

Taux Valorisation =
DIVIDE(
    CALCULATE(SUM(fait_flux_dechets[tonnage]),
              fait_flux_dechets[statut_traitement] = "Valorise"),
    SUM(fait_flux_dechets[tonnage]), 0
) * 100

Part Dangereux =
DIVIDE(
    CALCULATE(SUM(fait_flux_dechets[tonnage]),
              fait_flux_dechets[dangereux] = "Oui"),
    SUM(fait_flux_dechets[tonnage]), 0
) * 100
```

---

## Alignement avec l'offre Veolia

| Mission de l'offre | Implementation dans WasteIQ |
|--------------------|-----------------------------|
| Collecte et analyse des besoins | Specs fonctionnelles documentees dans `/specs` |
| Redaction de documents de specifications | Cahier des charges + plan de tests |
| Developpement de solutions data | Pipeline Python + API Next.js + SQLite |
| Amelioration de chatbots internes (Secure GPT) | Agent IA avec Groq (architecture Router-Executor) |
| Accompagnement utilisateurs IA | Interface chat intuitive + suggestions |
| Tests et recette fonctionnels | Tests unitaires des outils + validation des outputs |
| Parametrage agents IA (prompting) | 3 prompts specialises centralises et versiones |
| Identification des sources de donnees | Schema dimensionnel + nomenclature EWC officielle |

---

## Auteur

**Andre AMOUGOU** — Etudiant Master 1 Big Data & IA, ESTIAM Paris
- Stage Data Analyst chez SASU Syner'IA (2026)
- Candidat alternance Data & IA — Veolia Recyclage et Valorisation

---

*Logo Veolia utilise a des fins de demonstration uniquement.*