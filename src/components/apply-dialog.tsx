import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitApplication } from "@/lib/tracking.functions";

export function ApplyDialog({ openingId, title }: { openingId: string; title: string }) {
  const submit = useServerFn(submitApplication);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setState("busy");
    const fd = new FormData(e.currentTarget);
    const s = (k: string) => String(fd.get(k) ?? "").trim();
    try {
      await submit({ data: {
        openingId, jobTitle: title, name: s("name"), email: s("email"), phone: s("phone"),
        age: s("age") ? Number(s("age")) : undefined, location: s("location") || undefined,
        experience: s("experience") || undefined, message: s("message") || undefined,
      } });
      setState("done");
    } catch (x) {
      let m = x instanceof Error ? x.message : "Could not submit.";
      try { const p = JSON.parse(m); if (Array.isArray(p)) m = p[0]?.message ?? m; } catch { /* plain message */ }
      setErr(m); setState("idle");
    }
  }

  return <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setState("idle"); setErr(""); } }}>
    <DialogTrigger asChild><Button variant="ocean"><Send />Apply now</Button></DialogTrigger>
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
      {state === "done" ? <div className="py-6 text-center"><CheckCircle2 className="mx-auto size-12 text-primary" /><DialogTitle className="mt-4 text-xl">Application received</DialogTitle><DialogDescription className="mt-2">Thank you for applying for {title}. Our team will contact you shortly.</DialogDescription></div> : <>
        <DialogHeader><DialogTitle>Apply for {title}</DialogTitle><DialogDescription>Share your details and our recruitment team will get in touch.</DialogDescription></DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label htmlFor="ap-name">Full name *</Label><Input id="ap-name" name="name" required className="mt-1" /></div>
          <div><Label htmlFor="ap-email">Email *</Label><Input id="ap-email" name="email" type="email" required className="mt-1" /></div>
          <div><Label htmlFor="ap-phone">Phone *</Label><Input id="ap-phone" name="phone" type="tel" required className="mt-1" placeholder="+91…" /></div>
          <div><Label htmlFor="ap-age">Age</Label><Input id="ap-age" name="age" type="number" min={16} max={80} className="mt-1" /></div>
          <div><Label htmlFor="ap-exp">Experience</Label><Input id="ap-exp" name="experience" className="mt-1" placeholder="e.g. 5 years" /></div>
          <div className="sm:col-span-2"><Label htmlFor="ap-loc">Current location</Label><Input id="ap-loc" name="location" className="mt-1" placeholder="City, Country" /></div>
          <div className="sm:col-span-2"><Label htmlFor="ap-msg">Message</Label><Textarea id="ap-msg" name="message" rows={3} className="mt-1" /></div>
          {err && <p role="alert" className="text-sm font-semibold text-destructive sm:col-span-2">{err}</p>}
          <p className="text-xs text-muted-foreground sm:col-span-2">By applying you agree that Myway may store these details, along with your approximate location, to process your application.</p>
          <Button type="submit" variant="hero" className="sm:col-span-2" disabled={state === "busy"}>{state === "busy" ? <><Loader2 className="animate-spin" />Submitting…</> : "Submit application"}</Button>
        </form>
      </>}
    </DialogContent>
  </Dialog>;
}
