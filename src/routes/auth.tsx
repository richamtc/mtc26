import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Team Sign In — Myway Technical Consultants" },
      { name: "description", content: "Sign in for the Myway recruitment team to manage job openings." },
      { property: "og:title", content: "Team Sign In — Myway" },
      { property: "og:description", content: "Team access for managing current openings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return setMsg(error.message);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return setMsg("We couldn't verify this team account. Please try again.");
        const [{ data: isAdmin }, { data: isTeamMember }] = await Promise.all([
          supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
          supabase.rpc("has_role", { _user_id: user.id, _role: "user" }),
        ]);
        if (isAdmin) navigate({ to: "/admin/dashboard" });
        else if (isTeamMember) navigate({ to: "/admin/openings" });
        else {
          await supabase.auth.signOut();
          setMsg("This account doesn't have team access yet. Ask the Myway administrator to add your email first.");
        }
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: { full_name: fullName.trim(), phone: phone.trim() },
          },
        });
        if (error) return setMsg(error.message);
        setMsg("Check your email to confirm your account. Use the same email address your administrator invited.");
      }
    } catch {
      setMsg("We couldn't complete sign in right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="bg-ocean-soft px-5 py-20">
    <form onSubmit={submit} className="mx-auto max-w-md rounded-md border border-glass-border bg-glass p-8 shadow-soft backdrop-blur-xl">
      <h1 className="text-2xl font-bold text-foreground">{mode === "in" ? "Team sign in" : "Create team account"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">For the Myway team to manage current openings and team enquiries.</p>
      {mode === "up" && <p className="mt-3 rounded-md border border-border bg-background/70 p-3 text-sm text-muted-foreground">Team accounts are invitation-only. Ask the Myway administrator to add your work email before creating an account.</p>}
      <div className="mt-6 space-y-4">
        {mode === "up" && <>
          <div><Label htmlFor="full-name">Full name</Label><Input id="full-name" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-2" /></div>
          <div><Label htmlFor="phone">Mobile number</Label><Input id="phone" type="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-2" /></div>
        </>}
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2" /></div>
        <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2" /></div>
      </div>
      {msg && <p role={msg.startsWith("Check your email") ? "status" : "alert"} className="mt-4 text-sm font-semibold text-secondary">{msg}</p>}
      <Button className="mt-6 w-full" variant="hero" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</Button>
      <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="mt-4 w-full text-sm font-semibold text-secondary hover:underline">{mode === "in" ? "First time? Create the team account" : "Already have an account? Sign in"}</button>
    </form>
  </section>;
}
