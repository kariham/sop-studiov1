import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import mammoth from "mammoth";
import pdfParse from "pdf-parse";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: "OPENAI_API_KEY ontbreekt in Vercel Environment Variables." }, { status: 500 });
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Selecteer eerst een PDF- of DOCX-bestand." }, { status: 400 });
    if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "Bestand is groter dan 15 MB." }, { status: 413 });
    const name = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());
    let sourceText = "";
    if (name.endsWith(".pdf")) {
      const parsed = await pdfParse(buffer);
      sourceText = parsed.text;
    } else if (name.endsWith(".docx")) {
      const parsed = await mammoth.extractRawText({ buffer });
      sourceText = parsed.value;
    } else {
      return NextResponse.json({ error: "Alleen PDF en DOCX worden ondersteund." }, { status: 415 });
    }
    sourceText = sourceText.replace(/\s+/g, " ").trim();
    if (sourceText.length < 80) return NextResponse.json({ error: "Er kon onvoldoende tekst uit het document worden gelezen. Controleer of de PDF tekst bevat en geen scan/foto is." }, { status: 422 });
    if (sourceText.length > 90000) sourceText = sourceText.slice(0, 90000);

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions: `Je bent een ervaren QHSE-instructieontwikkelaar voor een chemische/industriële omgeving. Zet de aangeleverde SOP om in een helder Nederlandstalig videoscript. BELANGRIJK: verzin nooit technische waarden, PBM, grenswaarden, volgordes, noodmaatregelen of wettelijke eisen. Behoud alle veiligheidskritische details. Markeer ontbrekende of dubbelzinnige informatie in sourceGaps. Maak waarschuwingen expliciet. Het script moet begrijpelijk zijn voor uitvoerende medewerkers. Output uitsluitend geldige JSON zonder markdown.`,
      input: `Analyseer deze SOP en geef JSON met exact deze structuur:
{"title":"...","summary":"...","audience":"...","duration":"...","scenes":[{"heading":"...","narration":"...","visual":"...","safety":"..."}],"criticalWarnings":["..."],"sourceGaps":["..."]}
Maak 4 tot 8 logische scènes. narration is letterlijk de tekst voor de AI-presentator. Visual beschrijft een passende ondersteunende scène. Voeg geen niet-onderbouwde handelingen toe.
BRONDOCUMENT (${file.name}):
${sourceText}`
    });
    let text = response.output_text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    const script = JSON.parse(text);
    if (!script.title || !Array.isArray(script.scenes)) throw new Error("AI gaf geen geldig script terug.");
    return NextResponse.json({ script });
  } catch (error) {
    console.error("SOP analysis error", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Analyse mislukt." }, { status: 500 });
  }
}
