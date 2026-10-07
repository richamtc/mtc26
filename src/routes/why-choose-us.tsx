import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Banknote, Boxes, BriefcaseBusiness, Building2, Clock, Factory, Globe2, HeartPulse, Layers, Lightbulb, Laptop, Phone, Plane, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/why-choose-us")({
  head: () => ({ meta: [
    { title: "Why Choose Us — Myway Technical Consultants" },
    { name: "description", content: "Temp services, contract staffing, permanent staffing and bulk hiring built for the tech revolution across India and the Middle East." },
    { property: "og:title", content: "Why Choose Myway Technical Consultants" },
    { property: "og:description", content: "Innovative contract, permanent, and bulk hiring solutions delivering qualified candidates." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: WhyChooseUsPage,
});

const pillars = [
  { icon: Clock, title: "Contract Staffing", copy: "Flexible temp services for short-term assignments and seasonal demand — qualified professionals, deployed fast." },
  { icon: BadgeCheck, title: "Permanent Staffing", copy: "End-to-end permanent hiring with expert-led screening to find the right long-term fit for every role." },
  { icon: UsersRound, title: "Bulk Hiring Solutions", copy: "High-volume recruitment built for scale — we move quickly without compromising on candidate quality." },
  { icon: Globe2, title: "International Recruitment", copy: "Cross-border talent across India, the UAE and the Middle East, backed by a strong global network." },
];

const sectors = [
  [Laptop, "Telecommunications"], [Sparkles, "Semiconductors"], [Boxes, "IT Solutions"], [Banknote, "Banking & Finance"],
  [Factory, "Manufacturing"], [HeartPulse, "Pharmaceutical"], [Plane, "Aviation"], [Building2, "Building Materials"],
  [Lightbulb, "Lighting Industry"], [Layers, "Engineering & Infrastructure"],
] as const;

const reasons = [
  { icon: Sparkles, title: "Built for the tech revolution", copy: "Temp services designed for a fast-paced, high-tech world — we bring innovative solutions to every hiring challenge." },
  { icon: ShieldCheck, title: "Qualified, pre-screened talent", copy: "Access to the best talent for your employment positions, with a thorough expert-led screening process." },
  { icon: Layers, title: "End-to-end recruitment", copy: "From focused shortlists to onboarding, we deliver complete recruitment services with the flexibility you need." },
  { icon: BriefcaseBusiness, title: "A legacy you can trust", copy: "A renowned name among contract staffing agencies, with a track record across international professionals." },
];

function SectionTitle({ eyebrow, title, copy, onDark }: { eyebrow: string; title: string; copy?: string; onDark?: boolean }) {
  return <div className="max-w-2xl"><p className="mb-3 text-sm font-bold uppercase text-primary">{eyebrow}</p><h2 className={cn("text-3xl font-extrabold leading-tight md:text-5xl", onDark ? "text-primary-foreground" : "text-foreground")}>{title}</h2>{copy && <p className={cn("mt-5 leading-7", onDark ? "text-primary-foreground/90" : "text-muted-foreground")}>{copy}</p>}</div>;
}

function WhyChooseUsPage() {
  return <>
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-secondary" />
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-24 lg:px-8">
        <div className="reveal-up max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-glass px-4 py-2 text-xs font-bold uppercase text-secondary shadow-soft backdrop-blur-xl"><BadgeCheck className="size-4 text-primary"/> Why Choose Myway</div>
          <h1 className="text-4xl font-extrabold leading-[1.08] text-foreground md:text-6xl">Temp services built for the <span className="text-primary">tech revolution</span></h1>
          <p className="mt-7 text-lg leading-8 text-muted-foreground">Need extra staff for a short-term assignment? Searching for qualified seasonal employees? Look no further than Myway Technical Consultants.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Button size="lg" variant="hero" asChild><Link to="/contact">Contact us <ArrowRight /></Link></Button><Button size="lg" variant="ocean" asChild><Link to="/careers">Submit resume <BriefcaseBusiness /></Link></Button></div>
        </div>
      </div>
    </section>

    <section className="bg-ocean-soft"><div className="mx-auto max-w-7xl px-5 py-24 lg:px-8"><SectionTitle eyebrow="What we do" title="Solutions for every hiring challenge" copy="As a proficient temp agency, we bring innovative solutions to contract staffing, permanent staffing, and bulk hiring that deliver qualified candidates."/><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{pillars.map(({ icon: Icon, title, copy }) => <div key={title} className="min-h-56 rounded-md border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl transition-transform hover:-translate-y-1"><Icon className="size-8 text-secondary"/><h3 className="mt-8 text-lg font-bold text-foreground">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p></div>)}</div></div></section>

    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8"><SectionTitle eyebrow="Why choose us" title="The advantages of working with Myway" copy="With access to the best talent for your employment positions, we provide end-to-end recruitment services with the flexibility to adapt in an ever-changing world."/><div className="mt-12 grid gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-2">{reasons.map(({ icon: Icon, title, copy }) => <div key={title} className="flex gap-4 bg-background p-8 transition-colors hover:bg-ocean-soft"><Icon className="mt-1 size-7 shrink-0 text-primary"/><div><h3 className="text-lg font-bold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div></div>)}</div></section>

    <section className="bg-ink-soft text-primary-foreground"><div className="mx-auto max-w-7xl px-5 py-24 lg:px-8"><SectionTitle onDark eyebrow="Sector expertise" title="A legacy across international industries" copy="Myway Technical Consultants is a renowned name amongst contract staffing agencies. When it comes to temporary hiring solutions, we leverage our legacy of serving international professionals across these sectors."/><div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-primary-foreground/20 bg-primary-foreground/20 md:grid-cols-5">{sectors.map(([Icon, name]) => <div key={name} className="group bg-ink-soft p-4 transition-transform hover:-translate-y-1 md:p-5"><Icon className="size-6 text-primary transition-colors group-hover:text-accent md:size-7"/><h3 className="mt-3 break-words text-xs font-bold leading-5 text-primary-foreground md:mt-4 md:text-sm">{name}</h3></div>)}</div></div></section>

    <section className="px-5 pb-24 pt-10 md:pt-14 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-md bg-ink-soft p-8 text-primary-foreground shadow-soft md:flex-row md:items-center md:p-12"><div><p className="text-sm font-bold uppercase text-primary">Let’s talk</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold md:text-4xl">Contact us to learn more about contract staffing solutions.</h2></div><Button size="lg" variant="hero" asChild><Link to="/contact">Start a conversation <ArrowRight /></Link></Button></div></section>
  </>;
}
