import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, LayoutDashboard, LogOut, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { ResumeMatchDialog, openingToJd } from "@/components/resume-match";
import { publishOpening, splitLines, useIsAdmin, type Opening } from "@/lib/openings";

export const Route = createFileRoute("/_authenticated/admin/openings")({
  head: () => ({ meta: [{ title: "Manage Openings — Myway" }, { name: "robots", content: "noindex" }] }),
  component: AdminOpenings,
});

const empty = { title: "", industry: "", location: "", experience: "", employment_type: "Permanent", positions: "1", summary: "", skills: "", responsibilities: "" };

function AdminOpenings() {
  const { isAdmin, isTeam, loading } = useIsAdmin();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ["openings", "admin"],
    enabled: isTeam,
    queryFn: async () => {
      const { data, error } = await supabase.from("job_openings").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Opening[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["openings"] });

  async function submit(e: FormEvent) {
    e.preventDefault(); setMsg("");
    try {
      const payload = { ...f, skills: splitLines(f.skills), responsibilities: splitLines(f.responsibilities) };
      if (editId) {
        const { error } = await supabase.from("job_openings").update(payload).eq("id", editId);
        if (error) throw new Error(error.message);
        setMsg("Opening updated.");
      } else { await publishOpening(payload); setMsg("Opening published."); }
      setF(empty); setEditId(null); refresh();
    } catch (err) { setMsg(err instanceof Error ? err.message : "Could not publish."); }
  }
  function startEdit(o: Opening) {
    setEditId(o.id); setMsg("");
    setF({ title: o.title, industry: o.industry, location: o.location, experience: o.experience, employment_type: o.employment_type, positions: o.positions, summary: o.summary, skills: o.skills.join("\n"), responsibilities: o.responsibilities.join("\n") });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function toggle(o: Opening) { await supabase.from("job_openings").update({ is_published: !o.is_published }).eq("id", o.id); refresh(); }
  async function remove(o: Opening) { if (!confirm(`Delete "${o.title}"?`)) return; await supabase.from("job_openings").delete().eq("id", o.id); refresh(); }
  async function signOut() { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); }

  if (loading) return <p className="p-10 text-center text-muted-foreground">Loading…</p>;
  if (!isTeam) return <section className="px-5 py-20 text-center"><h1 className="text-2xl font-bold text-foreground">Team access only</h1><p className="mt-2 text-muted-foreground">This account doesn't have permission to manage openings.</p><Button className="mt-6" variant="outline" onClick={signOut}><LogOut />Sign out</Button></section>;

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return <section className="bg-ocean-soft px-5 py-14 lg:px-8">
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold text-foreground">Manage Current Openings</h1><div className="flex gap-2">{isAdmin && <Button variant="ocean" asChild><Link to="/admin/dashboard"><LayoutDashboard />Team Dashboard</Link></Button>}<Button variant="outline" asChild><Link to="/openings">View public page</Link></Button><Button variant="ghost" onClick={signOut}><LogOut />Sign out</Button></div></div>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-md border border-glass-border bg-glass p-6 shadow-soft backdrop-blur-xl sm:grid-cols-2">
        <h2 className="text-xl font-bold text-foreground sm:col-span-2">{editId ? "Edit opening" : "Post a new requirement"}</h2>
        <div className="sm:col-span-2"><Label>Job title</Label><Input required className="mt-2" value={f.title} onChange={set("title")} placeholder="e.g. Plant Manager" /></div>
        <div><Label>Industry</Label><Input required className="mt-2" value={f.industry} onChange={set("industry")} placeholder="e.g. Manufacturing" /></div>
        <div><Label>Location</Label><Input required className="mt-2" value={f.location} onChange={set("location")} placeholder="e.g. Dubai, UAE" /></div>
        <div><Label>Experience</Label><Input required className="mt-2" value={f.experience} onChange={set("experience")} placeholder="e.g. 8+ years" /></div>
        <div><Label>Job type</Label><Input className="mt-2" value={f.employment_type} onChange={set("employment_type")} placeholder="Permanent / Contract" /></div>
        <div><Label>Number of positions</Label><Input className="mt-2" value={f.positions} onChange={set("positions")} /></div>
        <div className="sm:col-span-2"><Label>Summary</Label><Textarea className="mt-2" rows={3} value={f.summary} onChange={set("summary")} /></div>
        <div><Label>Key skills (one per line or comma separated)</Label><Textarea className="mt-2" rows={4} value={f.skills} onChange={set("skills")} /></div>
        <div><Label>Responsibilities (one per line)</Label><Textarea className="mt-2" rows={4} value={f.responsibilities} onChange={set("responsibilities")} /></div>
        <div className="flex items-center gap-4 sm:col-span-2"><Button variant="hero" type="submit">{editId ? "Save changes" : "Publish opening"}</Button>{editId && <Button type="button" variant="ghost" onClick={() => { setEditId(null); setF(empty); }}>Cancel</Button>}{msg && <span className="text-sm font-semibold text-secondary">{msg}</span>}</div>
      </form>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold text-foreground">All openings</h2><ResumeMatchDialog jd="" title="Any job description" editableJd trigger={<Button variant="ocean">Match a resume to any JD</Button>} /></div>
      <div className="mt-4 grid gap-3">
        {list.data?.length === 0 && <p className="text-muted-foreground">Nothing posted yet.</p>}
        {list.data?.map((o) => <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-background p-4"><div><p className="font-bold text-foreground">{o.title} {!o.is_published && <span className="ml-2 text-xs font-semibold text-muted-foreground">(hidden)</span>}</p><p className="text-sm text-muted-foreground">{o.industry} · {o.location} · {o.experience}</p></div><div className="flex gap-2"><ResumeMatchDialog jd={openingToJd(o)} title={o.title} editableJd trigger={<Button size="sm" variant="ocean">Match resume</Button>} /><Button size="sm" variant="outline" onClick={() => startEdit(o)}><Pencil />Edit</Button><Button size="sm" variant="outline" onClick={() => toggle(o)}>{o.is_published ? <><EyeOff />Hide</> : <><Eye />Show</>}</Button><Button size="sm" variant="ghost" onClick={() => remove(o)} aria-label="Delete"><Trash2 /></Button></div></div>)}
      </div>
    </div>
  </section>;
}
