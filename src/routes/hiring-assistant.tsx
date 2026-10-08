import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, CheckCircle2, Loader2, Sparkles, Upload } from "lucide-react";
import { publishOpening, useIsAdmin } from "@/lib/openings";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createHiringBrief } from "@/lib/hiring-brief.functions";
import type { HiringBrief } from "@/lib/hiring-brief.server";
import { VoiceInput } from "@/components/voice-input";

export const Route = createFileRoute("/hiring-assistant")({
  head: () => ({
    meta: [
      { title: "AI Hiring Assistant — Myway Technical Consultants" },
      { name: "description", content: "Describe your hiring needs and get an AI-powered staffing recommendation and structured hiring brief." },
      { property: "og:title", content: "AI Hiring Assistant — Myway" },
      { property: "og:description", content: "Get the right staffing service and a ready hiring brief in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HiringAssistant,
});

const example = "We're a manufacturing company in Pune expanding to Dubai. We need 25 production supervisors and 3 plant managers with 8+ years experience within 2 months. Some roles may be project-based for 6 months.";

function HiringAssistant() {
  const run = useServerFn(createHiringBrief);
  const [needs, setNeeds] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState<HiringBrief | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (needs.trim().length < 20) return setError("Please describe your needs in a bit more detail.");
    setLoading(true); setError(""); setBrief(null);
    try {
      const res = await run({ data: { needs } });
      if (res.ok) setBrief(res.brief); else setError(res.error);
    } catch { setError("Could not generate the brief. Please try again."); }
    finally { setLoading(false); }
  }

  return <section className="bg-ocean-soft px-5 py-16 md:py-24 lg:px-8">
    <div className="mx-auto max-w-5xl">
      <p className="flex items-center gap-2 text-sm font-bold uppercase text-primary"><Sparkles className="size-4" />AI-powered</p>
      <h1 className="mt-4 text-4xl font-extrabold leading-tight text-foreground md:text-5xl">Hiring Assistant</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">Describe the roles you need to fill. We'll recommend the best staffing service and draft a structured hiring brief for you.</p>

      <form onSubmit={submit} className="mt-10 rounded-md border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl md:p-8">
        <label htmlFor="needs" className="text-sm font-semibold text-foreground">Your hiring needs</label>
        <textarea id="needs" value={needs} onChange={(e) => setNeeds(e.target.value)} maxLength={3000} rows={6} placeholder="Roles, number of people, location, experience, timeline, contract or permanent…" className="mt-2 w-full rounded-md border border-input bg-background/80 p-4 text-sm leading-6 text-foreground outline-none focus:ring-2 focus:ring-ring" />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <VoiceInput onText={(t) => setNeeds((prev) => (prev.trim() ? `${prev.trim()}\n${t}` : t).slice(0, 3000))} />
            <button type="button" onClick={() => setNeeds(example)} className="text-sm font-semibold text-secondary hover:underline">Try an example</button>
          </div>
          <Button variant="hero" size="lg" type="submit" disabled={loading}>{loading ? <><Loader2 className="animate-spin" />Generating…</> : <><Sparkles />Generate brief</>}</Button>
        </div>
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-destructive">{error}</p>}
      </form>

      {brief && <div className="reveal-up mt-10 grid gap-6">
        <div className="rounded-md bg-ink-soft p-7 text-primary-foreground shadow-soft">
          <p className="text-sm font-bold uppercase text-primary">Recommended service</p>
          <h2 className="mt-2 text-3xl font-extrabold">{brief.recommendedService}</h2>
          <p className="mt-3 leading-7 text-primary-foreground/80">{brief.reasoning}</p>
          <p className="mt-3 text-sm text-primary-foreground/60">Also consider: {brief.alternativeService}</p>
        </div>
        <div className="rounded-md border border-glass-border bg-glass p-7 shadow-soft backdrop-blur-xl">
          <p className="flex items-center gap-2 text-sm font-bold uppercase text-secondary"><Briefcase className="size-4" />Hiring brief</p>
          <h3 className="mt-2 text-2xl font-bold text-foreground">{brief.roleTitle}</h3>
          <p className="mt-2 leading-7 text-muted-foreground">{brief.summary}</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {([["Headcount", brief.headcount], ["Location", brief.location], ["Experience", brief.experienceLevel], ["Timeline", brief.timeline]] as const).map(([k, v]) => <div key={k} className="rounded-md bg-background/70 p-4"><dt className="text-xs font-bold uppercase text-muted-foreground">{k}</dt><dd className="mt-1 font-semibold text-foreground">{v}</dd></div>)}
          </dl>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <List title="Key skills" items={brief.keySkills} />
            <List title="Responsibilities" items={brief.responsibilities} />
          </div>
          <div className="mt-6"><h4 className="font-bold text-foreground">Ideal candidate</h4><p className="mt-2 leading-7 text-muted-foreground">{brief.idealCandidate}</p></div>
          <div className="mt-6"><List title="Next steps" items={brief.nextSteps} /></div>
        </div>
        <div className="flex flex-wrap gap-3"><Button variant="hero" size="lg" asChild><Link to="/contact">Send this brief to our team</Link></Button><Button variant="outline" size="lg" onClick={() => window.print()}>Print / save PDF</Button><PublishButton brief={brief} /></div>
      </div>}
    </div>
  </section>;
}

function PublishButton({ brief }: { brief: HiringBrief }) {
  const { isAdmin, loading } = useIsAdmin();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  if (loading) return null;
  if (!isAdmin) return <Button variant="ocean" size="lg" asChild><Link to="/auth"><Upload />Team sign in to publish JD</Link></Button>;
  if (state === "done") return <Button variant="ocean" size="lg" asChild><Link to="/openings"><CheckCircle2 />Published — view in Current Openings</Link></Button>;
  async function publish() {
    setState("busy"); setErr("");
    try {
      await publishOpening({
        title: brief.roleTitle, industry: "Open role", location: brief.location, experience: brief.experienceLevel,
        employment_type: brief.recommendedService, positions: brief.headcount, summary: `${brief.summary} ${brief.idealCandidate}`.trim(),
        skills: brief.keySkills, responsibilities: brief.responsibilities,
      });
      setState("done");
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not publish."); setState("error"); }
  }
  return <><Button variant="ocean" size="lg" onClick={publish} disabled={state === "busy"}>{state === "busy" ? <Loader2 className="animate-spin" /> : <Upload />}Publish JD to Current Openings</Button>{err && <p className="w-full text-sm text-destructive">{err}</p>}</>;
}

function List({ title, items }: { title: string; items: string[] }) {
  return <div><h4 className="font-bold text-foreground">{title}</h4><ul className="mt-3 space-y-2">{items.map((i) => <li key={i} className="flex gap-2 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />{i}</li>)}</ul></div>;
}
