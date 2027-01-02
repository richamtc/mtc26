import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2, Pause, Play, Plus, Quote, Send, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type PublicTestimonial = Pick<Database["public"]["Tables"]["testimonials"]["Row"], "id" | "client_name" | "company_name" | "industry" | "quote">;

export function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const testimonials = useQuery({
    queryKey: ["testimonials", "published"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("id, client_name, company_name, industry, quote")
        .eq("status", "published")
        .eq("is_template", false)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as PublicTestimonial[];
    },
  });
  const items = testimonials.data ?? [];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || items.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % items.length), 6500);
    return () => window.clearInterval(timer);
  }, [items.length, playing]);

  useEffect(() => {
    if (index >= items.length) setIndex(0);
  }, [index, items.length]);

  useEffect(() => {
    setExpanded(false);
  }, [index]);

  const active = items[index];
  const quote = active ? active.quote.trim() : "";
  const displayQuote = quote.startsWith('"') && quote.endsWith('"')
    ? quote.slice(1, -1)
    : quote.startsWith("“") && quote.endsWith("”")
      ? quote.slice(1, -1)
      : quote;
  const hasLongQuote = displayQuote.length > 300;

  return (
    <section className="relative overflow-hidden bg-background px-5 py-14 md:py-16 lg:px-8" aria-labelledby="testimonials-heading">
      <div className="pointer-events-none absolute -right-20 top-8 size-72 rounded-full bg-brand-soft/60 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-bold uppercase text-primary">Client voices</p>
            <h2 id="testimonials-heading" className="text-3xl font-extrabold leading-tight text-foreground md:text-4xl">Built on trust. Shared by our clients.</h2>
            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">Thoughtful partnerships begin with listening. Read feedback shared by the people we work with.</p>
          </div>
          <TestimonialSubmission className="self-start md:self-auto" />
        </div>

        <div className="mt-8">
          {testimonials.isLoading ? (
            <div className="rounded-md border border-border bg-card p-10 text-center text-muted-foreground">Loading client testimonials…</div>
          ) : testimonials.error ? (
            <div className="rounded-md border border-border bg-card p-10 text-center">
              <p role="alert" className="text-muted-foreground">Client testimonials could not be loaded right now.</p>
              <Button variant="outline" className="mt-4" onClick={() => void testimonials.refetch()}>Try again</Button>
            </div>
          ) : active ? (
            <article className="relative mx-auto max-w-4xl overflow-hidden rounded-md border border-border bg-card p-6 shadow-soft md:p-9" aria-live="polite">
              <div className="absolute inset-y-0 left-0 w-1.5 bg-primary" />
              <div className="flex items-center gap-1 text-primary" aria-label="Client testimonial">
                {[0, 1, 2, 3, 4].map((star) => <Star key={star} className="size-4 fill-current" aria-hidden="true" />)}
              </div>
              <Quote className="absolute right-6 top-6 size-10 text-primary/10 md:right-8 md:top-8 md:size-12" aria-hidden="true" />
              <blockquote className={`relative mt-5 max-w-3xl pr-28 font-display text-lg font-semibold leading-8 text-foreground sm:pr-0 md:text-xl md:leading-9 ${hasLongQuote && !expanded ? "line-clamp-4 sm:line-clamp-5" : ""}`}>{displayQuote}</blockquote>
              {hasLongQuote && <Button variant="link" size="sm" className="mt-2 h-auto px-0 text-secondary" onClick={() => setExpanded((value) => !value)}>{expanded ? "Show less" : "Read full testimonial"}</Button>}
              <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-lg font-extrabold text-foreground">{active.client_name}</p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">{active.company_name}</p>
                </div>
                <span className="w-fit rounded-full bg-ocean-soft px-4 py-2 text-xs font-bold uppercase tracking-wide text-secondary">{active.industry}</span>
              </div>
              {items.length > 1 && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-sm font-semibold text-muted-foreground">{index + 1} of {items.length}</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" aria-label="Previous testimonial" onClick={() => { setPlaying(false); setIndex((index + items.length - 1) % items.length); }}><ChevronLeft /></Button>
                  <Button variant="outline" size="sm" onClick={() => setPlaying((current) => !current)} aria-label={playing ? "Pause testimonials" : "Play testimonials"}>{playing ? <><Pause />Pause</> : <><Play />Play</>}</Button>
                  <Button variant="outline" size="icon" aria-label="Next testimonial" onClick={() => { setPlaying(false); setIndex((index + 1) % items.length); }}><ChevronRight /></Button>
                </div>
              </div>}
            </article>
          ) : (
            <div className="rounded-md border border-border bg-card px-6 py-12 text-center shadow-soft md:px-12">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-soft text-primary"><Quote className="size-7" /></span>
              <h3 className="mt-5 font-display text-xl font-bold text-foreground">Your story can be the first</h3>
              <p className="mx-auto mt-2 max-w-xl leading-7 text-muted-foreground">We haven’t published any testimonials yet. Share your experience and our team will review it before it appears here.</p>
              <TestimonialSubmission className="mt-6" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TestimonialSubmission({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setState("busy");
    const formData = new FormData(event.currentTarget);
    const value = (key: string) => String(formData.get(key) ?? "").trim();
    try {
      const { error } = await supabase.from("testimonials").insert({
        client_name: value("client_name"),
        company_name: value("company_name"),
        industry: value("industry"),
        quote: value("quote"),
        permission_to_publish: consent,
        status: "pending",
        is_template: false,
      });
      if (error) throw error;
      setState("done");
    } catch {
      setErrorMessage("We couldn’t submit your testimonial. Please check the details and try again.");
      setState("idle");
    }
  }

  function close(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setState("idle");
      setErrorMessage("");
      setConsent(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogTrigger asChild>
        <Button variant="hero" className={className}><Plus />Add testimonial</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {state === "done" ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto size-16 text-primary" strokeWidth={1.8} />
            <DialogTitle className="mt-4 text-xl font-bold text-foreground">Thank you for sharing</DialogTitle>
            <DialogDescription className="mt-3 leading-7">Your testimonial has been sent to our team for review. We’ll publish it here only after it has been approved.</DialogDescription>
            <Button variant="ocean" className="mt-6" onClick={() => close(false)}>Close</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Share your experience</DialogTitle>
              <DialogDescription>Your testimonial will be reviewed by the Myway team before it appears on this page.</DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div><Label htmlFor="testimonial-client-name">Your name</Label><Input id="testimonial-client-name" name="client_name" autoComplete="name" required minLength={2} maxLength={120} className="mt-1" /></div>
              <div><Label htmlFor="testimonial-company-name">Company name</Label><Input id="testimonial-company-name" name="company_name" autoComplete="organization" required minLength={2} maxLength={160} className="mt-1" /></div>
              <div className="sm:col-span-2"><Label htmlFor="testimonial-industry">Industry</Label><Input id="testimonial-industry" name="industry" required minLength={2} maxLength={100} className="mt-1" placeholder="e.g. Construction, Healthcare, IT" /></div>
              <div className="sm:col-span-2"><Label htmlFor="testimonial-quote">Your testimonial</Label><Textarea id="testimonial-quote" name="quote" required minLength={20} maxLength={2000} rows={5} className="mt-1" placeholder="Tell us about your experience working with Myway…" /></div>
              <label className="flex items-start gap-3 rounded-md border border-border bg-muted/50 p-3 text-sm leading-6 text-muted-foreground sm:col-span-2">
                <Checkbox checked={consent} onCheckedChange={(checked) => setConsent(checked === true)} className="mt-1" />
                <span>I give Myway Technical Consultants permission to publish this testimonial with my name and company after review. *</span>
              </label>
              {errorMessage && <p role="alert" className="text-sm font-semibold text-destructive sm:col-span-2">{errorMessage}</p>}
              <Button type="submit" variant="hero" className="sm:col-span-2" disabled={state === "busy" || !consent}>
                {state === "busy" ? <><Loader2 className="animate-spin" />Sending…</> : <>Send for review <Send /> </>}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}