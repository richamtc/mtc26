import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createHiringBrief } from "@/lib/hiring-brief.functions";
import type { HiringBrief } from "@/lib/hiring-brief.server";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "Contact Our Recruitment Team — Myway Technical Consultants" },
    { name: "description", content: "Contact Myway Technical Consultants in Delhi for recruitment across India and the Middle East." },
    { property: "og:title", content: "Contact Myway Technical Consultants" },
    { property: "og:description", content: "Start a hiring conversation with our Delhi recruitment team." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}), component: ContactPage,
});

function ContactPage() {
  return <>
    <section className="bg-ink-soft px-5 py-16 text-primary-foreground md:py-24 lg:px-8"><div className="mx-auto max-w-7xl"><p className="text-sm font-bold uppercase text-primary">Let’s talk talent</p><h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight md:text-6xl">Great teams begin with one good conversation.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-primary-foreground/70">Tell us what you’re hiring for. Our Delhi-based team supports organizations across India, the UAE, and the Middle East.</p></div></section>
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[.75fr_1.25fr] lg:px-8">
      <div><h2 className="text-3xl font-extrabold text-foreground">Contact our team</h2><div className="mt-8 space-y-4"><Contact href="tel:+917982514551" icon={Phone} label="Call us" value="+91 7982514551"/><Contact href="tel:+918743863895" icon={Phone} label="Alternate line" value="+91 8743863895"/><Contact href="mailto:mywaytechnicals@gmail.com" icon={Mail} label="Email us" value="mywaytechnicals@gmail.com"/><Contact icon={MapPin} label="Visit us" value="Delhi, India"/></div><Button className="mt-8" size="lg" variant="hero" asChild><a href="https://wa.me/917982514551" target="_blank" rel="noreferrer"><MessageCircle/>Chat on WhatsApp</a></Button></div>
      <div className="overflow-hidden rounded-md border border-border bg-muted shadow-soft"><iframe title="Map showing Delhi, India" src="https://www.google.com/maps?q=Delhi%2C%20India&output=embed" className="h-[470px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
    </section>
    <HiringBriefTool />
  </>;
}

const industries = ["IT & Software", "Manufacturing", "Pharmaceutical & Healthcare", "BFSI & NBFC", "Real Estate & Construction", "Building Materials", "Food & Hospitality", "E-commerce & Retail", "Automotive", "Other"];
const experienceLevels = ["Entry / Junior (0–2 years)", "Mid-level (3–7 years)", "Senior (8–14 years)", "Leadership (15+ years)", "Mixed levels"];

function HiringBriefTool() {
  const run = useServerFn(createHiringBrief);
  const [role, setRole] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState<HiringBrief | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!role.trim() || !industry || !location.trim() || !experience) return setError("Please fill in the role, industry, location and experience level.");
    const needs = `Role: ${role.trim()}. Industry: ${industry}. Location: ${location.trim()}. Experience level: ${experience}.${details.trim() ? ` Additional details: ${details.trim()}` : ""}`;
    setLoading(true); setError(""); setBrief(null);
    try {
      const res = await run({ data: { needs } });
      if (res.ok) setBrief(res.brief); else setError(res.error);
    } catch { setError("Could not generate the brief. Please try again."); }
    finally { setLoading(false); }
  }

  const inputCls = "mt-2 w-full rounded-md border border-input bg-background/80 p-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

  return <section className="bg-ocean-soft px-5 py-20 lg:px-8">
    <div className="mx-auto max-w-5xl">
      <p className="flex items-center gap-2 text-sm font-bold uppercase text-primary"><Sparkles className="size-4" />AI-powered</p>
      <h2 className="mt-4 text-3xl font-extrabold leading-tight text-foreground md:text-4xl">Get a structured staffing brief</h2>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">Tell us about the role and we'll recommend the right staffing service and draft a hiring brief you can send straight to our team.</p>

      <form onSubmit={submit} className="mt-10 rounded-md border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl md:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="hb-role" className="text-sm font-semibold text-foreground">Role / position</label><input id="hb-role" value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} placeholder="e.g. Production Supervisor" className={inputCls} /></div>
          <div><label htmlFor="hb-industry" className="text-sm font-semibold text-foreground">Industry</label><select id="hb-industry" value={industry} onChange={(e) => setIndustry(e.target.value)} className={inputCls}><option value="">Select an industry</option>{industries.map((i) => <option key={i} value={i}>{i}</option>)}</select></div>
          <div><label htmlFor="hb-location" className="text-sm font-semibold text-foreground">Location</label><input id="hb-location" value={location} onChange={(e) => setLocation(e.target.value)} maxLength={120} placeholder="e.g. Delhi NCR, Dubai, Tanzania" className={inputCls} /></div>
          <div><label htmlFor="hb-experience" className="text-sm font-semibold text-foreground">Experience level</label><select id="hb-experience" value={experience} onChange={(e) => setExperience(e.target.value)} className={inputCls}><option value="">Select experience level</option>{experienceLevels.map((l) => <option key={l} value={l}>{l}</option>)}</select></div>
        </div>
        <div className="mt-5"><label htmlFor="hb-details" className="text-sm font-semibold text-foreground">Anything else? <span className="font-normal text-muted-foreground">(optional)</span></label><textarea id="hb-details" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={2000} rows={3} placeholder="Headcount, timeline, contract or permanent, budget notes…" className={inputCls} /></div>
        <div className="mt-6 flex justify-end"><Button variant="hero" size="lg" type="submit" disabled={loading}>{loading ? <><Loader2 className="animate-spin" />Generating…</> : <><Sparkles />Generate brief</>}</Button></div>
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-destructive">{error}</p>}
      </form>

      {brief && <div className="reveal-up mt-10 grid gap-6">
        <div className="rounded-md bg-ink-soft p-7 text-primary-foreground shadow-soft">
          <p className="text-sm font-bold uppercase text-primary">Recommended service</p>
          <h3 className="mt-2 text-3xl font-extrabold">{brief.recommendedService}</h3>
          <p className="mt-3 leading-7 text-primary-foreground/80">{brief.reasoning}</p>
          <p className="mt-3 text-sm text-primary-foreground/60">Also consider: {brief.alternativeService}</p>
        </div>
        <div className="rounded-md border border-glass-border bg-glass p-7 shadow-soft backdrop-blur-xl">
          <p className="flex items-center gap-2 text-sm font-bold uppercase text-secondary"><Briefcase className="size-4" />Hiring brief</p>
          <h4 className="mt-2 text-2xl font-bold text-foreground">{brief.roleTitle}</h4>
          <p className="mt-2 leading-7 text-muted-foreground">{brief.summary}</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {([["Headcount", brief.headcount], ["Location", brief.location], ["Experience", brief.experienceLevel], ["Timeline", brief.timeline]] as const).map(([k, v]) => <div key={k} className="rounded-md bg-background/70 p-4"><dt className="text-xs font-bold uppercase text-muted-foreground">{k}</dt><dd className="mt-1 font-semibold text-foreground">{v}</dd></div>)}
          </dl>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <BriefList title="Key skills" items={brief.keySkills} />
            <BriefList title="Responsibilities" items={brief.responsibilities} />
          </div>
          <div className="mt-6"><h5 className="font-bold text-foreground">Ideal candidate</h5><p className="mt-2 leading-7 text-muted-foreground">{brief.idealCandidate}</p></div>
          <div className="mt-6"><BriefList title="Next steps" items={brief.nextSteps} /></div>
        </div>
        <div className="flex flex-wrap gap-3"><Button variant="hero" size="lg" asChild><a href="mailto:mywaytechnicals@gmail.com?subject=Hiring%20brief%20request"><Mail />Send this brief to our team</a></Button><Button variant="outline" size="lg" onClick={() => window.print()}>Print / save PDF</Button></div>
      </div>}
    </div>
  </section>;
}

function BriefList({ title, items }: { title: string; items: string[] }) {
  return <div><h5 className="font-bold text-foreground">{title}</h5><ul className="mt-3 space-y-2">{items.map((i) => <li key={i} className="flex gap-2 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />{i}</li>)}</ul></div>;
}

function Contact({ href, icon: Icon, label, value }: { href?: string; icon: typeof Phone; label: string; value: string }) {
  const body = <><span className="grid size-11 shrink-0 place-items-center rounded-md bg-ocean-soft text-secondary"><Icon /></span><span><span className="block text-xs font-bold uppercase text-muted-foreground">{label}</span><span className="mt-1 block font-semibold text-foreground">{value}</span></span></>;
  return href ? <a href={href} className="flex items-center gap-4 rounded-md border border-border bg-card p-4 shadow-soft transition-transform hover:-translate-y-0.5">{body}</a> : <div className="flex items-center gap-4 rounded-md border border-border bg-card p-4 shadow-soft">{body}</div>;
}