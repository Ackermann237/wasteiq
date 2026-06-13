"""
Outils (tools) disponibles pour l'agent WasteIQ.

Chaque outil est une fonction Python que l'agent peut appeler
pour répondre à une question métier :
- query_database : exécute du SQL en lecture seule
- consulter_nomenclature : recherche dans la nomenclature EWC
- info_site : récupère les infos d'un site Veolia
- statistiques_globales : KPIs métier prêts à l'emploi
"""

import sqlite3
import os
from dotenv import load_dotenv

load_dotenv()
DB_PATH = os.getenv("DB_PATH", "./data/wasteiq.db")


# === OUTIL 1 : Exécution SQL en lecture seule ===

def query_database(sql_query: str) -> str:
    """
    Exécute une requête SQL en lecture seule sur la base WasteIQ.

    Args:
        sql_query: requête SQL SELECT valide

    Returns:
        Résultats formatés en texte ou message d'erreur
    """
    # Sécurité : bloquer les opérations d'écriture
    interdits = ["INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "CREATE", "TRUNCATE"]
    if any(mot in sql_query.upper() for mot in interdits):
        return "❌ Erreur : seules les requêtes SELECT sont autorisées."

    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(sql_query)
        rows = cursor.fetchall()
        colonnes = [desc[0] for desc in cursor.description]
        conn.close()

        if not rows:
            return "Aucun résultat trouvé."

        # Limite l'output à 50 lignes pour éviter la surcharge
        if len(rows) > 50:
            rows = rows[:50]
            note = f"\n(Affichage limité aux 50 premières lignes sur {len(rows)})"
        else:
            note = ""

        # Format tabulaire lisible
        resultat = " | ".join(colonnes) + "\n"
        resultat += "-" * (len(resultat) - 1) + "\n"
        for row in rows:
            resultat += " | ".join(str(val) for val in row) + "\n"

        return resultat + note

    except sqlite3.Error as e:
        return f"❌ Erreur SQL : {str(e)}"


# === OUTIL 2 : Consultation de la nomenclature ===

def consulter_nomenclature(code_ou_libelle: str) -> str:
    """
    Recherche une entrée dans la nomenclature EWC par code ou libellé.

    Args:
        code_ou_libelle: code EWC (ex: "20 03 01") ou mot-clé (ex: "huile")

    Returns:
        Détails de l'entrée trouvée
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        # Recherche par code OU par libellé/famille
        cursor.execute("""
            SELECT code_ewc, libelle, famille, dangereux, valorisable,
                   filieres_traitement, reglementation
            FROM nomenclature
            WHERE code_ewc LIKE ?
               OR libelle LIKE ?
               OR famille LIKE ?
        """, (f"%{code_ou_libelle}%", f"%{code_ou_libelle}%", f"%{code_ou_libelle}%"))

        rows = cursor.fetchall()
        conn.close()

        if not rows:
            return f"Aucune entrée trouvée pour '{code_ou_libelle}'."

        resultat = ""
        for row in rows:
            resultat += f"\n📋 Code EWC : {row[0]}\n"
            resultat += f"   Libellé : {row[1]}\n"
            resultat += f"   Famille : {row[2]}\n"
            resultat += f"   Dangereux : {'Oui' if row[3] else 'Non'}\n"
            resultat += f"   Valorisable : {'Oui' if row[4] else 'Non'}\n"
            resultat += f"   Filières : {row[5]}\n"
            resultat += f"   Réglementation : {row[6]}\n"
            resultat += "-" * 50

        return resultat

    except sqlite3.Error as e:
        return f"❌ Erreur : {str(e)}"


# === OUTIL 3 : Informations sur un site ===

def info_site(nom_ou_code_site: str) -> str:
    """
    Récupère les informations d'un site Veolia par nom ou code.

    Args:
        nom_ou_code_site: nom (ex: "Aubervilliers") ou code (ex: "AUB93")

    Returns:
        Informations détaillées du site
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        cursor.execute("""
            SELECT code_site, nom, adresse, region, type_installation,
                   capacite_tonnes_an, icpe_rubriques, certifications, specialites
            FROM sites
            WHERE code_site LIKE ? OR nom LIKE ?
        """, (f"%{nom_ou_code_site}%", f"%{nom_ou_code_site}%"))

        rows = cursor.fetchall()
        conn.close()

        if not rows:
            return f"Aucun site trouvé pour '{nom_ou_code_site}'."

        resultat = ""
        for row in rows:
            resultat += f"\n🏭 {row[1]} ({row[0]})\n"
            resultat += f"   Adresse : {row[2]}\n"
            resultat += f"   Région : {row[3]}\n"
            resultat += f"   Type : {row[4]}\n"
            resultat += f"   Capacité : {row[5]:,} tonnes/an\n"
            resultat += f"   Rubriques ICPE : {row[6]}\n"
            resultat += f"   Certifications : {row[7]}\n"
            resultat += f"   Spécialités : {row[8]}\n"
            resultat += "-" * 50

        return resultat

    except sqlite3.Error as e:
        return f"❌ Erreur : {str(e)}"


# === OUTIL 4 : KPIs métier prêts à l'emploi ===

def statistiques_globales() -> str:
    """
    Retourne les KPIs métier principaux de WasteIQ.
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        # KPI 1 : Tonnage total traité
        cursor.execute("SELECT ROUND(SUM(tonnage), 2) FROM flux_dechets")
        tonnage_total = cursor.fetchone()[0]

        # KPI 2 : Taux de valorisation
        cursor.execute("""
            SELECT
                ROUND(SUM(CASE WHEN statut_traitement = 'Valorisé' THEN tonnage ELSE 0 END) * 100.0
                / SUM(tonnage), 2) AS taux_valorisation
            FROM flux_dechets
        """)
        taux_valo = cursor.fetchone()[0]

        # KPI 3 : Part de déchets dangereux
        cursor.execute("""
            SELECT
                ROUND(SUM(CASE WHEN dangereux = 'Oui' THEN tonnage ELSE 0 END) * 100.0
                / SUM(tonnage), 2) AS part_dangereux
            FROM flux_dechets
        """)
        part_dang = cursor.fetchone()[0]

        # KPI 4 : Top 3 sites par tonnage
        cursor.execute("""
            SELECT site, ROUND(SUM(tonnage), 2) AS total
            FROM flux_dechets
            GROUP BY site
            ORDER BY total DESC
            LIMIT 3
        """)
        top_sites = cursor.fetchall()

        # KPI 5 : Nombre de flux en attente
        cursor.execute("SELECT COUNT(*) FROM flux_dechets WHERE statut_traitement = 'En attente'")
        en_attente = cursor.fetchone()[0]

        conn.close()

        resultat = f"""
📊 KPIs WasteIQ — Vue d'ensemble
{'=' * 50}
🏋️  Tonnage total traité         : {tonnage_total:,} tonnes
♻️  Taux de valorisation         : {taux_valo} %
⚠️  Part de déchets dangereux    : {part_dang} %
⏳ Flux en attente de traitement : {en_attente}

🏆 Top 3 sites par tonnage :
"""
        for i, (site, total) in enumerate(top_sites, 1):
            resultat += f"   {i}. {site} : {total:,} tonnes\n"

        return resultat

    except sqlite3.Error as e:
        return f"❌ Erreur : {str(e)}"


# === TEST RAPIDE ===

if __name__ == "__main__":
    print("🧪 Test des outils WasteIQ\n")

    print("--- TEST 1 : statistiques globales ---")
    print(statistiques_globales())

    print("\n--- TEST 2 : info site Aubervilliers ---")
    print(info_site("Aubervilliers"))

    print("\n--- TEST 3 : nomenclature 'huile' ---")
    print(consulter_nomenclature("huile"))

    print("\n--- TEST 4 : requête SQL ---")
    print(query_database("""
        SELECT region, ROUND(SUM(tonnage), 2) AS tonnes
        FROM flux_dechets
        WHERE dangereux = 'Oui'
        GROUP BY region
        ORDER BY tonnes DESC
    """))