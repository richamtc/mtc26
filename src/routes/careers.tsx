import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Mail, MessageCircle, Phone, UploadCloud } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { submitProfile } from "@/lib/profile-submission.functions";

export const Route = createFileRoute("/careers")({
  head: () => ({ meta: [
    { title: "Careers & Resume Submission — Myway Technical Consultants" },
    { name: "description", content: "Submit your profile for IT and non-IT opportunities across India and the Middle East." },
    { property: "og:title", content: "Find Your Next Opportunity — Myway" },
    { property: "og:description", content: "Share your profile with our specialist recruitment team." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}), component: CareersPage,
});

function CareersPage() {
  const run = useServerFn(submitProfile);
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [industry, setIndustry] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload = {
      name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), phone: String(f.get("phone") ?? ""),
      location: String(f.get("location") ?? ""), industry, experience: String(f.get("experience") ?? ""),
      message: String(f.get("message") ?? ""),
    };
    if (!payload.name.trim() || !payload.email.trim() || !payload.phone.trim() || !payload.location.trim() || !industry || !payload.experience.trim()) {
      return setError("Please fill in all required fields.");
    }
    setLoading(true); setError("");
    try {
      const res = await run({ data: payload });
      if (res.ok) { setOpen(true); (e.target as HTMLFormElement).reset?.(); setFileName(""); setIndustry(""); }
      else setError(res.error);
    } catch { setError("We couldn't send your profile right now. Please try again shortly, or reach us on WhatsApp."); }
    finally { setLoading(false); }
  }

  return <section className="relative overflow-hidden bg-ocean-soft px-5 py-16 md:py-24 lg:px-8">
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.8fr_1.2fr]">
      <div className="lg:pt-14"><p className="text-sm font-bold uppercase text-primary">Your next move</p><h1 className="mt-4 text-4xl font-extrabold leading-tight text-foreground md:text-6xl">Your experience deserves the right opportunity.</h1><p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">Share your profile with our recruitment specialists. We’ll match your skills with roles across India and the Middle East.</p><div className="mt-10 space-y-5 text-sm font-semibold text-foreground"><p className="flex gap-3"><CheckCircle2 className="text-primary"/>Mid to senior-level opportunities</p><p className="flex gap-3"><CheckCircle2 className="text-secondary"/>IT and non-IT specialist roles</p><p className="flex gap-3"><CheckCircle2 className="text-accent"/>Confidential, expert-led matching</p></div></div>
      <form onSubmit={submit} className="rounded-md border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl md:p-10"><h2 className="text-2xl font-bold text-foreground">Submit your profile</h2><p className="mt-2 text-sm text-muted-foreground">Tell us where you want to go next.</p><div className="mt-8 grid gap-5 sm:grid-cols-2"><Field label="Full Name"><Input name="name" required maxLength={100} placeholder="Your full name" /></Field><Field label="Email Address"><Input name="email" required type="email" maxLength={255} placeholder="you@example.com" /></Field><Field label="Phone Number"><Input name="phone" required type="tel" maxLength={30} placeholder="+91 …" /></Field><Field label="Location"><Input name="location" required maxLength={120} placeholder="City, Country" /></Field><Field label="Years of Experience"><Input name="experience" required type="number" min="0" max="50" placeholder="e.g. 8" /></Field><Field label="Industry"><Select required value={industry} onValueChange={setIndustry}><SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger><SelectContent>{["IT & Software","Manufacturing","Pharmaceutical","Aviation","BFSI & NBFC","Engineering & Infrastructure","Other"].map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></Field></div><div className="mt-5"><Label htmlFor="message">Message <span className="font-normal text-muted-foreground">(optional)</span></Label><textarea id="message" name="message" maxLength={2000} rows={3} placeholder="Current role, notice period, preferred locations…" className="mt-2 w-full rounded-md border border-input bg-background/80 p-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" /></div><div className="mt-5"><Label htmlFor="resume">Upload Resume</Label><label htmlFor="resume" className="mt-2 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-secondary/50 bg-background/70 px-5 text-center hover:bg-ocean-soft"><UploadCloud className="mb-2 text-secondary"/><span className="text-sm font-semibold text-foreground">{fileName || "Choose your resume"}</span><span className="mt-1 text-xs text-muted-foreground">PDF, DOC or DOCX</span></label><Input id="resume" className="sr-only" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} /></div>{error && <p role="alert" className="mt-4 text-sm font-semibold text-destructive">{error}</p>}<Button className="mt-7 w-full" size="lg" variant="hero" type="submit" disabled={loading}>{loading ? <><Loader2 className="animate-spin" />Sending…</> : "Submit resume"}</Button></form>
    </div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="border-glass-border bg-glass text-center shadow-soft backdrop-blur-xl"><CheckCircle2 className="mx-auto size-12 text-primary"/><DialogTitle className="text-center text-2xl">Thank you!</DialogTitle><DialogDescription className="text-center text-base leading-7">Thank you for contacting us. We have received your enquiry and will get back to you shortly.</DialogDescription><div className="mt-3 grid gap-3 text-sm"><a className="flex items-center justify-center gap-2 font-semibold text-foreground" href="tel:+917982514551"><Phone className="size-4 text-secondary"/>+91 7982514551 · +91 8743863895</a><a className="flex items-center justify-center gap-2 font-semibold text-foreground" href="mailto:mywaytechnicals@gmail.com"><Mail className="size-4 text-secondary"/>mywaytechnicals@gmail.com</a></div><Button variant="hero" asChild><a href="https://wa.me/917982514551" target="_blank" rel="noreferrer"><MessageCircle/>Connect on WhatsApp</a></Button></DialogContent></Dialog>
  </section>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>; }
