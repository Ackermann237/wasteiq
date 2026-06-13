"""
Classifieur automatique de déchets industriels.

À partir d'une description textuelle, l'agent identifie :
- Le code EWC (European Waste Catalogue)
- La dangerosité
- La valorisabilité
- La filière de traitement recommandée
- La réglementation applicable

Utilise Groq (Llama 3.3 70B) pour la classification en JSON strict.
"""

import os
import json
from groq import Groq
from dotenv import load_dotenv
from agent.prompts import SYSTEM_PROMPT_CLASSIFIER

load_dotenv()

# Initialisation du client Groq
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Modèle utilisé (rapide et performant)
MODEL = "llama-3.3-70b-versatile"


def classifier_dechet(description: str) -> dict:
    """
    Classe un déchet à partir de sa description.

    Args:
        description: description textuelle du déchet
                     (ex: "bidon d'huile de moteur usagée 200L")

    Returns:
        Dictionnaire avec code EWC, dangerosité, filière, etc.
    """
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT_CLASSIFIER},
                {"role": "user", "content": f"Classe ce déchet : {description}"}
            ],
            temperature=0.1,  # Bas pour réponse déterministe
            max_tokens=500,
            response_format={"type": "json_object"},  # Force JSON
        )

        contenu = response.choices[0].message.content
        return json.loads(contenu)

    except json.JSONDecodeError as e:
        return {"erreur": f"Réponse non-JSON : {str(e)}", "brut": contenu}
    except Exception as e:
        return {"erreur": str(e)}


def afficher_classification(resultat: dict):
    """Affichage lisible du résultat de classification."""
    if "erreur" in resultat:
        print(f"❌ Erreur : {resultat['erreur']}")
        return

    print(f"\n📋 RÉSULTAT DE CLASSIFICATION")
    print("=" * 50)
    print(f"Code EWC          : {resultat.get('code_ewc', 'N/A')}")
    print(f"Libellé           : {resultat.get('libelle', 'N/A')}")
    print(f"Famille           : {resultat.get('famille', 'N/A')}")
    print(f"Dangereux         : {'⚠️  Oui' if resultat.get('dangereux') else '✅ Non'}")
    print(f"Valorisable       : {'♻️  Oui' if resultat.get('valorisable') else '🔥 Non'}")
    print(f"Filière           : {resultat.get('filiere_recommandee', 'N/A')}")
    print(f"Réglementation    : {resultat.get('reglementation', 'N/A')}")
    print(f"Confiance         : {resultat.get('confiance', 0):.0%}")
    print(f"Justification     : {resultat.get('justification', 'N/A')}")
    print("=" * 50)


# === TESTS ===

if __name__ == "__main__":
    print("🧪 Test du classifieur de déchets\n")

    cas_de_test = [
        "Bidon de 200L d'huile moteur usagée provenant de notre garage",
        "Palette de cartons d'emballage propres",
        "Vieux ordinateurs et écrans à recycler",
        "Fûts de solvants chlorés industriels",
        "Déchets alimentaires de cantine d'entreprise",
        "Plaques d'amiante issues d'un chantier de désamiantage",
    ]

    for i, desc in enumerate(cas_de_test, 1):
        print(f"\n--- CAS {i} : {desc} ---")
        resultat = classifier_dechet(desc)
        afficher_classification(resultat)