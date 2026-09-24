import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Banknote, Boxes, BriefcaseBusiness, Building2, Factory, HeartPulse, Laptop, Lightbulb, Plane, SearchCheck, ShieldCheck, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorldVisual } from "@/components/world-visual";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Global Recruitment Consultancy — Myway Technical Consultants" },
    { name: "description", content: "End-to-end IT and non-IT recruitment across PAN India, UAE and the Middle East." },
    { property: "og:title", content: "Your Global Recruitment Partner — Myway" },
    { property: "og:description", content: "The right mid-to-senior talent across India and the Middle East." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: HomePage,
});

const industries = [
  [Laptop, "IT & Software"], [Factory, "Manufacturing"], [HeartPulse, "Pharmaceutical"], [Plane, "Aviation"],
  [Banknote, "BFSI & NBFC"], [Building2, "Building Materials"], [Lightbulb, "Lighting Industry"], [Boxes, "Engineering & Infrastructure"],
] as const;
const services = ["Executive Search", "Permanent Hiring", "Contract Staffing", "International Recruitment", "Bulk Hiring Solutions"];
const partners = [["IT Companies", "Startups to enterprise tech firms"], ["Manufacturing Units", "Skilled workforce for industrial growth"], ["Pharma & Healthcare", "Critical talent across medical sectors"], ["BFSI & NBFC", "Top professionals for finance"], ["Middle East Clients", "UAE & Gulf recruitment support"]];

function SectionTitle({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return <div className="max-w-2xl"><p className="mb-3 text-sm font-bold uppercase text-primary">{eyebrow}</p><h2 className="text-3xl font-extrabold leading-tight text-foreground md:text-5xl">{title}</h2>{copy && <p className="mt-5 leading-7 text-muted-foreground">{copy}</p>}</div>;
}

function HomePage() {
  return <>
    <section className="relative min-h-[calc(100vh-4.5rem)] overflow-hidden bg-background">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-secondary" />
      <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl items-center gap-8 px-5 py-14 lg:grid-cols-[1.02fr_.98fr] lg:px-8">
        <div className="reveal-up relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-glass px-4 py-2 text-xs font-bold uppercase text-secondary shadow-soft backdrop-blur-xl"><BadgeCheck className="size-4 text-primary"/> PAN India · UAE · Middle East</div>
          <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.06] text-foreground md:text-7xl">Your Global <span className="text-primary">Recruitment</span> Partner</h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-muted-foreground">Hiring across PAN India & Middle East · IT & Non-IT · Mid to Senior Level Experts</p>
          <div className="mt-9 flex flex-wrap gap-3"><Button size="lg" variant="hero" asChild><Link to="/contact">Hire talent <ArrowRight /></Link></Button><Button size="lg" variant="ocean" asChild><Link to="/careers">Submit resume <BriefcaseBusiness /></Link></Button></div>
          <div className="mt-12 flex flex-wrap gap-8 border-t border-border pt-7"><div><strong className="block font-display text-2xl text-foreground">End-to-end</strong><span className="text-sm text-muted-foreground">Hiring support</span></div><div><strong className="block font-display text-2xl text-foreground">Cross-border</strong><span className="text-sm text-muted-foreground">Talent network</span></div><div><strong className="block font-display text-2xl text-foreground">Expert-led</strong><span className="text-sm text-muted-foreground">Screening process</span></div></div>
        </div>
        <WorldVisual />
      </div>
    </section>

    <section className="bg-ink-soft text-primary-foreground"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-16 md:grid-cols-[1fr_1.2fr] lg:px-8"><SectionTitle eyebrow="Our approach" title="The right fit. Without the noise."/><div><p className="text-lg leading-8 text-primary-foreground/75">We provide end-to-end manpower solutions across industries, helping organizations find the right talent efficiently with a strong database and expert screening process.</p><div className="mt-7 grid gap-4 sm:grid-cols-2"><div className="flex gap-3"><SearchCheck className="mt-1 shrink-0 text-primary"/><span>Focused shortlist, aligned to every role</span></div><div className="flex gap-3"><ShieldCheck className="mt-1 shrink-0 text-accent"/><span>Thorough, expert-led candidate screening</span></div></div></div></div></section>

    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8"><SectionTitle eyebrow="Industry expertise" title="Talent networks built around your world" copy="Domain understanding helps us move faster and introduce people who are ready to make an impact."/><div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-4">{industries.map(([Icon, name]) => <div key={name} className="group bg-background p-6 transition-transform hover:-translate-y-1 hover:bg-ocean-soft"><Icon className="size-8 text-secondary transition-colors group-hover:text-primary"/><h3 className="mt-8 text-base font-bold text-foreground">{name}</h3></div>)}</div></section>

    <section className="bg-ocean-soft"><div className="mx-auto max-w-7xl px-5 py-24 lg:px-8"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><SectionTitle eyebrow="Recruitment services" title="Built for every hiring challenge"/><p className="max-w-md text-sm leading-7 text-muted-foreground">Flexible search and staffing models for focused leadership roles, high-volume teams, and global expansion.</p></div><div className="mt-12 grid gap-4 md:grid-cols-5">{services.map((service, i) => <div key={service} className="min-h-48 rounded-md border border-glass-border bg-glass p-5 shadow-soft backdrop-blur-xl transition-transform hover:-translate-y-1"><span className="text-sm font-bold text-primary">0{i + 1}</span><h3 className="mt-12 text-xl font-bold leading-snug text-foreground">{service}</h3></div>)}</div></div></section>

    <section className="overflow-hidden py-24"><div className="mx-auto max-w-7xl px-5 lg:px-8"><SectionTitle eyebrow="Our clients & hiring partners" title="Trusted across sectors and borders" copy="Supporting startups, SMEs, and multinational companies with dependable recruitment expertise."/></div><div className="mt-12 flex w-max marquee-track gap-4 px-4">{[...partners, ...partners].map(([name, desc], i) => <div key={`${name}-${i}`} className="w-72 shrink-0 rounded-md border border-border bg-card p-6 shadow-soft grayscale transition-all hover:-translate-y-1 hover:grayscale-0"><UsersRound className="text-secondary"/><h3 className="mt-8 font-bold text-foreground">{name}</h3><p className="mt-2 text-sm text-muted-foreground">{desc}</p></div>)}</div></section>

    <section className="px-5 pb-24 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-md bg-ink-soft p-8 text-primary-foreground shadow-soft md:flex-row md:items-center md:p-12"><div><p className="text-sm font-bold uppercase text-primary">Let’s build your team</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold md:text-4xl">We don’t just fill positions — we build careers and organizations.</h2></div><Button size="lg" variant="hero" asChild><Link to="/contact">Start a conversation <ArrowRight /></Link></Button></div></section>
  </>;
}
