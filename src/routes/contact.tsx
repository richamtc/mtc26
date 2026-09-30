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

function Contact({ href, icon: Icon, label, value }: { href?: string; icon: typeof Phone; label: string; value: string }) {
  const body = <><span className="grid size-11 shrink-0 place-items-center rounded-md bg-ocean-soft text-secondary"><Icon /></span><span><span className="block text-xs font-bold uppercase text-muted-foreground">{label}</span><span className="mt-1 block font-semibold text-foreground">{value}</span></span></>;
  return href ? <a href={href} className="flex items-center gap-4 rounded-md border border-border bg-card p-4 shadow-soft transition-transform hover:-translate-y-0.5">{body}</a> : <div className="flex items-center gap-4 rounded-md border border-border bg-card p-4 shadow-soft">{body}</div>;
}