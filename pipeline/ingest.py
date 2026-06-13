"""
Script de génération de données fictives pour WasteIQ.
Simule des flux de déchets industriels traités par Veolia
sur plusieurs sites en France.
"""

import csv
import random
from datetime import datetime, timedelta
from faker import Faker
from pathlib import Path

fake = Faker('fr_FR')
Faker.seed(42)
random.seed(42)

# === RÉFÉRENTIELS MÉTIER ===

SITES = [
    {"nom": "Site Aubervilliers", "region": "Île-de-France", "code": "AUB93"},
    {"nom": "Site Lyon Sud", "region": "Auvergne-Rhône-Alpes", "code": "LYS69"},
    {"nom": "Site Marseille", "region": "PACA", "code": "MRS13"},
    {"nom": "Site Bordeaux", "region": "Nouvelle-Aquitaine", "code": "BDX33"},
    {"nom": "Site Lille", "region": "Hauts-de-France", "code": "LIL59"},
    {"nom": "Site Nantes", "region": "Pays de la Loire", "code": "NAN44"},
    {"nom": "Site Strasbourg", "region": "Grand Est", "code": "STR67"},
    {"nom": "Site Toulouse", "region": "Occitanie", "code": "TLS31"},
]

# Codes EWC (European Waste Catalogue) — référentiel réel
TYPES_DECHETS = [
    {"type": "Déchets industriels banals", "code_ewc": "20 03 01", "dangereux": False, "valorisable": True},
    {"type": "Déchets plastiques", "code_ewc": "15 01 02", "dangereux": False, "valorisable": True},
    {"type": "Déchets papier carton", "code_ewc": "15 01 01", "dangereux": False, "valorisable": True},
    {"type": "Déchets métalliques ferreux", "code_ewc": "17 04 05", "dangereux": False, "valorisable": True},
    {"type": "Déchets métalliques non-ferreux", "code_ewc": "17 04 07", "dangereux": False, "valorisable": True},
    {"type": "Déchets organiques", "code_ewc": "20 01 08", "dangereux": False, "valorisable": True},
    {"type": "Déchets verre", "code_ewc": "15 01 07", "dangereux": False, "valorisable": True},
    {"type": "Huiles usagées", "code_ewc": "13 02 05", "dangereux": True, "valorisable": True},
    {"type": "Solvants halogénés", "code_ewc": "14 06 02", "dangereux": True, "valorisable": False},
    {"type": "Batteries au plomb", "code_ewc": "16 06 01", "dangereux": True, "valorisable": True},
    {"type": "DEEE (équipements électroniques)", "code_ewc": "16 02 14", "dangereux": False, "valorisable": True},
    {"type": "Déchets amiantés", "code_ewc": "17 06 05", "dangereux": True, "valorisable": False},
]

STATUTS = ["Traité", "Valorisé", "En attente", "En cours", "Refusé"]
STATUTS_POIDS = [0.40, 0.30, 0.15, 0.10, 0.05]  # Probabilités

MODES_VALORISATION = [
    "Recyclage matière",
    "Valorisation énergétique",
    "Compostage",
    "Réemploi",
    "Élimination",
    "Stockage",
]


def generer_operateurs(n=15):
    """Génère une liste fixe d'opérateurs."""
    return [fake.name() for _ in range(n)]


def generer_flux_dechets(nb_lignes=2000, date_debut="2024-01-01", date_fin="2024-12-31"):
    """
    Génère nb_lignes de flux de déchets entre date_debut et date_fin.
    """
    operateurs = generer_operateurs()
    debut = datetime.strptime(date_debut, "%Y-%m-%d")
    fin = datetime.strptime(date_fin, "%Y-%m-%d")
    delta = (fin - debut).days

    flux = []
    for i in range(1, nb_lignes + 1):
        site = random.choice(SITES)
        dechet = random.choice(TYPES_DECHETS)
        date = debut + timedelta(days=random.randint(0, delta))

        # Tonnage réaliste selon le type
        if dechet["dangereux"]:
            tonnage = round(random.uniform(0.1, 5.0), 2)
        else:
            tonnage = round(random.uniform(0.5, 50.0), 2)

        statut = random.choices(STATUTS, weights=STATUTS_POIDS)[0]

        # Si dangereux et non valorisable, mode = Élimination
        if dechet["dangereux"] and not dechet["valorisable"]:
            mode = "Élimination"
        elif statut == "Valorisé":
            mode = random.choice(["Recyclage matière", "Valorisation énergétique", "Compostage", "Réemploi"])
        else:
            mode = random.choice(MODES_VALORISATION)

        flux.append({
            "id_flux": f"FLX-{i:06d}",
            "date": date.strftime("%Y-%m-%d"),
            "site": site["nom"],
            "code_site": site["code"],
            "region": site["region"],
            "type_dechet": dechet["type"],
            "code_ewc": dechet["code_ewc"],
            "dangereux": "Oui" if dechet["dangereux"] else "Non",
            "tonnage": tonnage,
            "statut_traitement": statut,
            "valorisable": "Oui" if dechet["valorisable"] else "Non",
            "mode_valorisation": mode,
            "operateur": random.choice(operateurs),
            "client_entreprise": fake.company(),
        })

    return flux


def sauvegarder_csv(flux, chemin):
    """Sauvegarde les flux dans un fichier CSV."""
    Path(chemin).parent.mkdir(parents=True, exist_ok=True)
    with open(chemin, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=flux[0].keys())
        writer.writeheader()
        writer.writerows(flux)
    print(f"✅ {len(flux)} lignes générées dans {chemin}")


if __name__ == "__main__":
    flux = generer_flux_dechets(nb_lignes=2000)
    sauvegarder_csv(flux, "data/flux_dechets.csv")

    # Affiche un aperçu
    print("\n📊 Aperçu des 3 premières lignes :")
    for ligne in flux[:3]:
        print(ligne)