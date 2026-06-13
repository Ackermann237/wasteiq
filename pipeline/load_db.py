"""
Charge le CSV des flux de déchets dans une base SQLite.
Crée aussi les tables de référence (sites, nomenclature).
"""

import sqlite3
import json
import pandas as pd
from pathlib import Path
from dotenv import load_dotenv
import os

load_dotenv()

DB_PATH = os.getenv("DB_PATH", "./data/wasteiq.db")
CSV_FLUX = "data/flux_dechets.csv"
JSON_NOMENCLATURE = "data/nomenclature_dechets.json"
JSON_SITES = "data/sites_veolia.json"


def creer_base():
    """Crée la base SQLite avec les 3 tables principales."""
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # === TABLE 1 : FLUX DE DÉCHETS ===
    cursor.execute("DROP TABLE IF EXISTS flux_dechets")
    cursor.execute("""
        CREATE TABLE flux_dechets (
            id_flux TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            site TEXT NOT NULL,
            code_site TEXT NOT NULL,
            region TEXT NOT NULL,
            type_dechet TEXT NOT NULL,
            code_ewc TEXT NOT NULL,
            dangereux TEXT NOT NULL,
            tonnage REAL NOT NULL,
            statut_traitement TEXT NOT NULL,
            valorisable TEXT NOT NULL,
            mode_valorisation TEXT,
            operateur TEXT,
            client_entreprise TEXT
        )
    """)

    # === TABLE 2 : NOMENCLATURE EWC ===
    cursor.execute("DROP TABLE IF EXISTS nomenclature")
    cursor.execute("""
        CREATE TABLE nomenclature (
            code_ewc TEXT PRIMARY KEY,
            libelle TEXT NOT NULL,
            famille TEXT NOT NULL,
            dangereux INTEGER NOT NULL,
            valorisable INTEGER NOT NULL,
            filieres_traitement TEXT,
            reglementation TEXT
        )
    """)

    # === TABLE 3 : SITES VEOLIA ===
    cursor.execute("DROP TABLE IF EXISTS sites")
    cursor.execute("""
        CREATE TABLE sites (
            code_site TEXT PRIMARY KEY,
            nom TEXT NOT NULL,
            adresse TEXT,
            region TEXT NOT NULL,
            type_installation TEXT,
            capacite_tonnes_an INTEGER,
            icpe_rubriques TEXT,
            certifications TEXT,
            specialites TEXT
        )
    """)

    # === INDEX pour requêtes rapides ===
    cursor.execute("CREATE INDEX idx_flux_site ON flux_dechets(site)")
    cursor.execute("CREATE INDEX idx_flux_date ON flux_dechets(date)")
    cursor.execute("CREATE INDEX idx_flux_type ON flux_dechets(type_dechet)")
    cursor.execute("CREATE INDEX idx_flux_ewc ON flux_dechets(code_ewc)")
    cursor.execute("CREATE INDEX idx_flux_statut ON flux_dechets(statut_traitement)")

    conn.commit()
    conn.close()
    print(f"✅ Base créée : {DB_PATH}")


def charger_flux():
    """Charge le CSV dans la table flux_dechets."""
    df = pd.read_csv(CSV_FLUX)
    conn = sqlite3.connect(DB_PATH)
    df.to_sql("flux_dechets", conn, if_exists="append", index=False)
    conn.close()
    print(f"✅ {len(df)} flux insérés dans flux_dechets")


def charger_nomenclature():
    """Charge la nomenclature JSON dans la table nomenclature."""
    with open(JSON_NOMENCLATURE, "r", encoding="utf-8") as f:
        data = json.load(f)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    for cat in data["categories"]:
        cursor.execute("""
            INSERT INTO nomenclature
            (code_ewc, libelle, famille, dangereux, valorisable, filieres_traitement, reglementation)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            cat["code_ewc"],
            cat["libelle"],
            cat["famille"],
            1 if cat["dangereux"] else 0,
            1 if cat["valorisable"] else 0,
            " | ".join(cat["filieres_traitement"]),
            cat["reglementation"],
        ))

    conn.commit()
    conn.close()
    print(f"✅ {len(data['categories'])} entrées de nomenclature insérées")


def charger_sites():
    """Charge les sites Veolia dans la table sites."""
    with open(JSON_SITES, "r", encoding="utf-8") as f:
        data = json.load(f)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    for site in data["sites"]:
        cursor.execute("""
            INSERT INTO sites
            (code_site, nom, adresse, region, type_installation, capacite_tonnes_an,
             icpe_rubriques, certifications, specialites)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            site["code_site"],
            site["nom"],
            site["adresse"],
            site["region"],
            site["type_installation"],
            site["capacite_tonnes_an"],
            " | ".join(site["icpe_rubriques"]),
            " | ".join(site["certifications"]),
            " | ".join(site["specialites"]),
        ))

    conn.commit()
    conn.close()
    print(f"✅ {len(data['sites'])} sites insérés")


def verifier_chargement():
    """Affiche un récapitulatif du contenu de la base."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    print("\n📊 Vérification du contenu de la base :")
    print("-" * 50)

    for table in ["flux_dechets", "nomenclature", "sites"]:
        cursor.execute(f"SELECT COUNT(*) FROM {table}")
        count = cursor.fetchone()[0]
        print(f"  {table:20s} : {count} lignes")

    # Exemple de requête métier
    print("\n📈 Tonnage total par région :")
    print("-" * 50)
    cursor.execute("""
        SELECT region, ROUND(SUM(tonnage), 2) as total_tonnage
        FROM flux_dechets
        GROUP BY region
        ORDER BY total_tonnage DESC
    """)
    for row in cursor.fetchall():
        print(f"  {row[0]:30s} : {row[1]} tonnes")

    conn.close()


if __name__ == "__main__":
    print("🔧 Initialisation de la base WasteIQ\n")
    creer_base()
    charger_flux()
    charger_nomenclature()
    charger_sites()
    verifier_chargement()
    print("\n✨ Base prête à l'emploi !")