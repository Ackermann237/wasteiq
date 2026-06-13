"""
Export des données WasteIQ pour Power BI.
Modèle dimensionnel en étoile : 1 table de faits + 3 dimensions + 1 calendrier.
"""

import sqlite3
import pandas as pd
import os

DB_PATH = "./data/wasteiq.db"
OUTPUT_DIR = "./dashboard/powerbi_data"

os.makedirs(OUTPUT_DIR, exist_ok=True)


def export_tables():
    conn = sqlite3.connect(DB_PATH)

    # === TABLE DE FAITS ===
    df_flux = pd.read_sql_query("SELECT * FROM flux_dechets", conn)
    df_flux["date"] = pd.to_datetime(df_flux["date"])
    df_flux["annee"] = df_flux["date"].dt.year
    df_flux["mois"] = df_flux["date"].dt.month
    df_flux["trimestre"] = df_flux["date"].dt.quarter
    df_flux["semaine"] = df_flux["date"].dt.isocalendar().week.astype(int)
    df_flux["annee_mois"] = df_flux["date"].dt.strftime("%Y-%m")

    df_flux.to_csv(f"{OUTPUT_DIR}/fait_flux_dechets.csv", index=False, encoding="utf-8-sig")
    print(f"  fait_flux_dechets.csv : {len(df_flux)} lignes")

    # === DIMENSION NOMENCLATURE ===
    df_nom = pd.read_sql_query("SELECT * FROM nomenclature", conn)
    df_nom.to_csv(f"{OUTPUT_DIR}/dim_nomenclature.csv", index=False, encoding="utf-8-sig")
    print(f"  dim_nomenclature.csv : {len(df_nom)} lignes")

    # === DIMENSION SITES ===
    df_sites = pd.read_sql_query("SELECT * FROM sites", conn)
    df_sites.to_csv(f"{OUTPUT_DIR}/dim_sites.csv", index=False, encoding="utf-8-sig")
    print(f"  dim_sites.csv : {len(df_sites)} lignes")

    # === DIMENSION CALENDRIER ===
    date_min = df_flux["date"].min()
    date_max = df_flux["date"].max()
    dates = pd.date_range(start=date_min, end=date_max, freq="D")

    df_cal = pd.DataFrame({
        "date": dates,
        "annee": dates.year,
        "trimestre": dates.quarter,
        "mois_num": dates.month,
        "mois_nom": dates.strftime("%B"),
        "mois_court": dates.strftime("%b"),
        "semaine": dates.isocalendar().week.astype(int),
        "jour_semaine": dates.strftime("%A"),
        "jour_num": dates.day,
        "annee_mois": dates.strftime("%Y-%m"),
    })
    df_cal.to_csv(f"{OUTPUT_DIR}/dim_calendrier.csv", index=False, encoding="utf-8-sig")
    print(f"  dim_calendrier.csv : {len(df_cal)} lignes")

    conn.close()


if __name__ == "__main__":
    print("Export des donnees pour Power BI\n")
    export_tables()
    print(f"\nFichiers dans : {OUTPUT_DIR}/")