import { NextRequest } from "next/server";
import { groq, GROQ_MODEL } from "@/lib/groq";
import { SYSTEM_PROMPT_CLASSIFIER } from "@/lib/prompts";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT_CLASSIFIER },
        { role: "user", content: `Classe ce dechet : ${description}` },
      ],
      temperature: 0.1,
      max_tokens: 500,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content || "{}";
    const result = JSON.parse(content);

    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Erreur /api/classify :", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}