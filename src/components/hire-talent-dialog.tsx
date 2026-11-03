import { useState, type FormEvent, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitHireEnquiry, type HireEnquiryInput } from "@/lib/hire-enquiry.functions";

const levels = ["Junior", "Middle", "Senior"] as const;

export function HireTalentDialog({ children, dialogTitle = "Hire talent" }: { children: ReactNode; dialogTitle?: string }) {
  const submit = useServerFn(submitHireEnquiry);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setState("busy");
    const fd = new FormData(e.currentTarget);
    const s = (k: string) => String(fd.get(k) ?? "").trim();
    const chosen = levels.filter((l) => fd.get(`level-${l}`) === "on");
    const payload: HireEnquiryInput = {
      name: s("name"), company: s("company"), email: s("email"), phone: s("phone"),
      openPositions: Number(s("openPositions")), hiringLevels: [...chosen],
      message: s("message") || undefined,
    };
    try {
      await submit({ data: payload });
      setState("done");
    } catch (x) {
      let m = x instanceof Error ? x.message : "Could not submit.";
      try { const p = JSON.parse(m); if (Array.isArray(p)) m = p[0]?.message ?? m; } catch { /* plain message */ }
      setErr(m); setState("idle");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setState("idle"); setErr(""); } }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {state === "done" ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto size-16 text-primary" strokeWidth={1.8} />
            <DialogTitle className="mt-4 text-xl font-bold text-foreground">Enquiry submitted</DialogTitle>
            <DialogDescription className="mt-3 leading-7">
              Thank you for contacting Myway Technical Consultants. We will respond to you shortly.
            </DialogDescription>
            <Button variant="ocean" className="mt-6" onClick={() => { setOpen(false); setState("idle"); }}>Close</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{dialogTitle}</DialogTitle>
              <DialogDescription>Tell us about your hiring needs and our team will get in touch.</DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="ht-name">Your name *</Label><Input id="ht-name" name="name" required className="mt-1" /></div>
              <div><Label htmlFor="ht-company">Company name *</Label><Input id="ht-company" name="company" required className="mt-1" /></div>
              <div><Label htmlFor="ht-phone">Mobile number *</Label><Input id="ht-phone" name="phone" type="tel" required className="mt-1" placeholder="+91…" /></div>
              <div><Label htmlFor="ht-email">Email ID *</Label><Input id="ht-email" name="email" type="email" required className="mt-1" /></div>
              <div><Label htmlFor="ht-positions">Number of open positions *</Label><Input id="ht-positions" name="openPositions" type="number" min={1} required className="mt-1" /></div>
              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-medium">What level of hiring do you majorly have? *</legend>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {levels.map((l) => (
                    <label key={l} className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                      <Checkbox name={`level-${l}`} className="data-[state=checked]:border-primary data-[state=checked]:bg-primary" /> {l} level
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <Label htmlFor="ht-msg">Anything else about your requirement</Label>
                <Textarea id="ht-msg" name="message" rows={3} className="mt-1" placeholder="Roles, skills, location, timeline…" />
              </div>
              {err && <p role="alert" className="text-sm font-semibold text-destructive sm:col-span-2">{err}</p>}
              <Button type="submit" variant="hero" className="sm:col-span-2" disabled={state === "busy"}>
                {state === "busy" ? <><Loader2 className="animate-spin" />Submitting…</> : <>Submit <Send /></>}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
