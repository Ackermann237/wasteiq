/**
 * Client Groq partagé.
 * Utilisé par les routes API (chat, classify).
 */

import Groq from "groq-sdk";

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY manquante dans .env.local");
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Modèle utilisé : Llama 3.3 70B (rapide et performant)
export const GROQ_MODEL = "llama-3.3-70b-versatile";