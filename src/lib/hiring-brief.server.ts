import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export type HiringBrief = {
  recommendedService: string;
  reasoning: string;
  alternativeService: string;
  roleTitle: string;
  summary: string;
  headcount: string;
  location: string;
  experienceLevel: string;
  timeline: string;
  keySkills: string[];
  responsibilities: string[];
  idealCandidate: string;
  nextSteps: string[];
};

const SYSTEM = `You are a senior recruitment consultant at Myway Technical Consultants (India, Tanzania, Middle East, UAE; IT & non-IT; mid to senior level).
Services: Contract Staffing, Permanent Staffing, Bulk Hiring, Executive Search, Manpower Outsourcing.
Given an employer's hiring needs, recommend the single best service and write a structured hiring brief.
Respond with ONLY a JSON object (no markdown) with keys:
recommendedService, reasoning (2-3 sentences), alternativeService, roleTitle, summary (2 sentences), headcount, location, experienceLevel, timeline,
keySkills (5-8 strings), responsibilities (4-6 strings), idealCandidate (1-2 sentences), nextSteps (3-4 strings).
Use "Not specified" for unknown string fields. Keep it concise.`;

export async function generateHiringBrief(needs: string): Promise<HiringBrief> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured.");
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    system: SYSTEM,
    prompt: needs,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  let text: string;
  try {
    text = await result.text;
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    if (status === 429) throw new Error("Too many requests right now. Please try again in a minute.");
    if (status === 402 || status === 403) throw new Error("The AI assistant is temporarily unavailable. Please contact us directly.");
    throw new Error("Could not generate the brief. Please try again.");
  }
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("The AI returned an unexpected response. Please try again.");
  const raw = JSON.parse(match[0]) as Partial<HiringBrief>;
  const s = (v: unknown) => (typeof v === "number" ? String(v) : typeof v === "string" && v.trim() ? v : "Not specified");
  const a = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 8) : []);
  return {
    recommendedService: s(raw.recommendedService),
    reasoning: s(raw.reasoning),
    alternativeService: s(raw.alternativeService),
    roleTitle: s(raw.roleTitle),
    summary: s(raw.summary),
    headcount: s(raw.headcount),
    location: s(raw.location),
    experienceLevel: s(raw.experienceLevel),
    timeline: s(raw.timeline),
    keySkills: a(raw.keySkills),
    responsibilities: a(raw.responsibilities),
    idealCandidate: s(raw.idealCandidate),
    nextSteps: a(raw.nextSteps),
  };
}
