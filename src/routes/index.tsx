import { IndustryTalentNetworks } from "@/components/industry-talent-networks";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, SearchCheck, ShieldCheck, UserSearch, UserCheck, ClipboardList, Globe2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorldVisual } from "@/components/world-visual";
import { HireTalentDialog } from "@/components/hire-talent-dialog";
import { TestimonialsSection } from "@/components/testimonials";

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

const services = [
  { title: "Executive Search", icon: UserSearch },
  { title: "Permanent Hiring", icon: UserCheck },
  { title: "Contract Staffing", icon: ClipboardList },
  { title: "International Recruitment", icon: Globe2 },
  { title: "Bulk Hiring Solutions", icon: Users },
];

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
          <div className="mt-9 flex flex-wrap gap-3"><HireTalentDialog><Button size="lg" variant="hero">Hire talent <ArrowRight /></Button></HireTalentDialog><Button size="lg" variant="ocean" asChild><Link to="/careers">Submit resume <BriefcaseBusiness /></Link></Button></div>
          <div className="mt-12 flex flex-wrap gap-8 border-t border-border pt-7"><div><strong className="block font-display text-2xl text-foreground">End-to-end</strong><span className="text-sm text-muted-foreground">Hiring support</span></div><div><strong className="block font-display text-2xl text-foreground">Cross-border</strong><span className="text-sm text-muted-foreground">Talent network</span></div><div><strong className="block font-display text-2xl text-foreground">Expert-led</strong><span className="text-sm text-muted-foreground">Screening process</span></div></div>
        </div>
        <WorldVisual />
      </div>
    </section>

    <section className="bg-ocean-soft"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-16 md:grid-cols-[1fr_1.2fr] lg:px-8"><div className="max-w-2xl"><p className="mb-3 text-sm font-bold uppercase text-primary">Our approach</p><h2 className="text-3xl font-extrabold leading-tight text-ink-soft md:text-5xl">The right fit. Without the noise.</h2></div><div><p className="text-lg leading-8 text-muted-foreground">We provide end-to-end manpower solutions across industries, helping organizations find the right talent efficiently with a strong database and expert screening process.</p><div className="mt-7 grid gap-4 text-foreground/80 sm:grid-cols-2"><div className="flex gap-3"><SearchCheck className="mt-1 shrink-0 text-primary"/><span>Focused shortlist, aligned to every role</span></div><div className="flex gap-3"><ShieldCheck className="mt-1 shrink-0 text-secondary"/><span>Thorough, expert-led candidate screening</span></div></div></div></div></section>

    <IndustryTalentNetworks />

    <TestimonialsSection />

    <section className="bg-ocean-soft"><div className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><SectionTitle eyebrow="Recruitment services" title="Built for every hiring challenge"/><p className="max-w-md text-sm leading-7 text-muted-foreground">Flexible search and staffing models for focused leadership roles, high-volume teams, and global expansion.</p></div><ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{services.map(({ title, icon: Icon }) => <li key={title} className="flex items-center gap-3"><Icon aria-hidden="true" className="size-6 shrink-0 text-secondary"/><span className="text-base font-semibold text-foreground">{title}</span></li>)}</ul></div></section>

    <section className="px-5 pb-24 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-md bg-ink-soft p-8 text-primary-foreground shadow-soft md:flex-row md:items-center md:p-12"><div><p className="text-sm font-bold uppercase text-primary">Let’s build your team</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold md:text-4xl">We don’t just fill positions — we build careers and organizations.</h2></div><Button size="lg" variant="hero" asChild><Link to="/contact">Start a conversation <ArrowRight /></Link></Button></div></section>
  </>;
}
