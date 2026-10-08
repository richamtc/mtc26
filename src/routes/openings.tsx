import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, Clock, Mail, MapPin, MessageCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, type Opening } from "@/lib/openings";
import { ResumeMatchDialog, openingToJd } from "@/components/resume-match";
import { ApplyDialog } from "@/components/apply-dialog";

export const Route = createFileRoute("/openings")({
  head: () => ({
    meta: [
      { title: "Current Openings — Myway Technical Consultants" },
      { name: "description", content: "Browse live job openings across India, the UAE, Middle East and Tanzania, and apply via WhatsApp or email." },
      { property: "og:title", content: "Current Job Openings — Myway" },
      { property: "og:description", content: "Live IT and non-IT roles from our recruitment team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OpeningsPage,
});

function OpeningsPage() {
  const { isAdmin } = useIsAdmin();
  const { data, isLoading, error } = useQuery({
    queryKey: ["openings", "public"],
    queryFn: async () => {
      const { data, error } = await supabase.from("job_openings").select("*").eq("is_published", true).order("created_at", { ascending: false });
      if (error) throw error;
      return data as Opening[];
    },
  });

  return <section className="bg-ocean-soft px-5 py-16 md:py-24 lg:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold uppercase text-primary">We're hiring for our clients</p><h1 className="mt-3 text-4xl font-extrabold text-foreground md:text-5xl">Current Openings</h1><p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">Live requirements across India, the UAE, the Middle East and Tanzania. Found a fit? Apply in one tap.</p></div>
        {isAdmin && <Button variant="hero" asChild><Link to="/admin/openings">Manage openings</Link></Button>}
      </div>
      <div className="mt-10 grid gap-5">
        {isLoading && <p className="text-muted-foreground">Loading openings…</p>}
        {error && <p className="text-destructive">Could not load openings. Please refresh.</p>}
        {data && data.length === 0 && <div className="rounded-md border border-glass-border bg-glass p-8 text-center shadow-soft"><p className="font-semibold text-foreground">No openings posted right now.</p><p className="mt-2 text-sm text-muted-foreground">Send us your resume and we'll reach out when the right role opens.</p><Button className="mt-5" variant="ocean" asChild><Link to="/careers">Submit resume</Link></Button></div>}
        {data?.map((o) => <OpeningCard key={o.id} o={o} />)}
      </div>
    </div>
  </section>;
}

export function OpeningCard({ o }: { o: Opening }) {
  const msg = encodeURIComponent(`Hello Myway, I'd like to apply for the "${o.title}" opening (${o.location}).`);
  return <article className="rounded-md border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl md:p-8">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase text-primary">{o.industry}</span><h2 className="mt-3 text-2xl font-bold text-foreground">{o.title}</h2></div><span className="text-xs text-muted-foreground">Posted {new Date(o.created_at).toLocaleDateString()}</span></div>
    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"><span className="flex items-center gap-1.5"><MapPin className="size-4 text-secondary" />{o.location}</span><span className="flex items-center gap-1.5"><Clock className="size-4 text-secondary" />{o.experience}</span><span className="flex items-center gap-1.5"><Briefcase className="size-4 text-secondary" />{o.employment_type}</span><span className="flex items-center gap-1.5"><Users className="size-4 text-secondary" />{o.positions} position(s)</span></div>
    {o.summary && <p className="mt-4 leading-7 text-muted-foreground">{o.summary}</p>}
    {o.skills.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{o.skills.map((s) => <span key={s} className="rounded-md bg-background/80 px-2.5 py-1 text-xs font-semibold text-foreground">{s}</span>)}</div>}
    {o.responsibilities.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{o.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>}
    <div className="mt-6 flex flex-wrap gap-3"><ApplyDialog openingId={o.id} title={o.title} /><Button variant="hero" asChild><a href={`https://wa.me/918743863895?text=${msg}`} target="_blank" rel="noreferrer"><MessageCircle />Apply on WhatsApp</a></Button><Button variant="outline" asChild><a href={`mailto:mywaytechnicals@gmail.com?subject=${encodeURIComponent("Application: " + o.title)}&body=${msg}`}><Mail />Apply by email</a></Button><ResumeMatchDialog jd={openingToJd(o)} title={o.title} /></div>
  </article>;
}
