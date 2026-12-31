import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/openings";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  head: () => ({ meta: [
    { title: "Team Dashboard — Myway Technical Consultants" },
    { name: "description", content: "Private Myway administrator dashboard for enquiries, applications, visitors, and support requests." },
    { property: "og:title", content: "Team Dashboard — Myway" },
    { property: "og:description", content: "Private team access to recruitment enquiries and website activity." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Dashboard,
});

type Tab = "visitors" | "enquiries" | "applications" | "support" | "team" | "testimonials";
const fmt = (d: string) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
const loc = (r: { city?: string | null; region?: string | null; country?: string | null }) => [r.city, r.region, r.country].filter(Boolean).join(", ") || "—";

function useRows<T>(table: "page_visits" | "hire_enquiries" | "job_applications" | "support_conversations", enabled: boolean) {
  return useQuery({
    queryKey: ["admin", table], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from(table).select("*").order(table === "support_conversations" ? "updated_at" : "created_at", { ascending: false }).limit(300);
      if (error) throw error;
      return data as T[];
    },
  });
}

function Table({ head, rows }: { head: string[]; rows: (string | number | null | undefined)[][] }) {
  if (!rows.length) return <p className="mt-6 text-muted-foreground">Nothing yet.</p>;
  return <div className="mt-6 overflow-x-auto rounded-md border border-border bg-background">
    <table className="w-full text-left text-sm"><thead className="bg-muted text-foreground"><tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-border align-top">{r.map((c, j) => <td key={j} className="px-3 py-2 text-muted-foreground">{c ?? "—"}</td>)}</tr>)}</tbody></table>
  </div>;
}

function Dashboard() {
  const { isAdmin, loading } = useIsAdmin();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("enquiries");
  const visits = useRows<any>("page_visits", isAdmin && tab === "visitors");
  const enquiries = useRows<any>("hire_enquiries", isAdmin && tab === "enquiries");
  const apps = useRows<any>("job_applications", isAdmin && tab === "applications");
  const support = useRows<any>("support_conversations", isAdmin && tab === "support");
  const testimonials = useQuery({
    queryKey: ["admin", "testimonials"],
    enabled: isAdmin && tab === "testimonials",
    queryFn: async () => {
      const { data, error } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const invites = useQuery({
    queryKey: ["admin", "team-invites"],
    enabled: isAdmin && tab === "team",
    queryFn: async () => {
      const { data, error } = await supabase.from("team_invites").select("id, email, created_at").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [openChat, setOpenChat] = useState<string | null>(null);
  const [testimonialMessage, setTestimonialMessage] = useState("");
  const [testimonialBusy, setTestimonialBusy] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({ client_name: "", company_name: "", industry: "", quote: "" });
  const [testimonialPermission, setTestimonialPermission] = useState(false);

  async function addInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInviteMessage("");
    setInviteBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again to invite a teammate.");
      const { error } = await supabase.from("team_invites").insert({ email: inviteEmail.trim().toLowerCase(), invited_by: user.id });
      if (error) throw error;
      setInviteEmail("");
      setInviteMessage("Invitation added. The teammate can now create an account with this email and confirm it from their inbox.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "team-invites"] });
    } catch (error) {
      setInviteMessage(error instanceof Error && error.message.includes("duplicate") ? "This email already has a pending invitation." : "Could not add this invitation. Please check the email and try again.");
    } finally {
      setInviteBusy(false);
    }
  }

  async function removeInvite(id: string) {
    const { error } = await supabase.from("team_invites").delete().eq("id", id);
    if (error) setInviteMessage("Could not remove this invitation.");
    else await queryClient.invalidateQueries({ queryKey: ["admin", "team-invites"] });
  }

  function startTestimonialEdit(testimonial: NonNullable<typeof testimonials.data>[number]) {
    setEditingTestimonialId(testimonial.id);
    setTestimonialForm({
      client_name: testimonial.client_name,
      company_name: testimonial.company_name,
      industry: testimonial.industry,
      quote: testimonial.quote,
    });
    setTestimonialPermission(testimonial.permission_to_publish);
    setTestimonialMessage("");
  }

  function cancelTestimonialEdit() {
    setEditingTestimonialId(null);
    setTestimonialForm({ client_name: "", company_name: "", industry: "", quote: "" });
    setTestimonialPermission(false);
  }

  async function saveTestimonial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTestimonialBusy(true);
    setTestimonialMessage("");
    const values = {
      client_name: testimonialForm.client_name.trim(),
      company_name: testimonialForm.company_name.trim(),
      industry: testimonialForm.industry.trim(),
      quote: testimonialForm.quote.trim(),
      is_template: false,
      permission_to_publish: testimonialPermission,
    };
    const result = editingTestimonialId
      ? await supabase.from("testimonials").update(values).eq("id", editingTestimonialId).select("id").single()
      : await supabase.from("testimonials").insert({ ...values, status: "draft" }).select("id").single();
    setTestimonialBusy(false);
    if (result.error) {
      setTestimonialMessage("Could not save this testimonial. Please review it and try again.");
      return;
    }
    setTestimonialMessage(editingTestimonialId ? "Testimonial changes saved." : "Draft testimonial added.");
    cancelTestimonialEdit();
    await queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] });
    await queryClient.invalidateQueries({ queryKey: ["testimonials", "published"] });
  }

  async function updateTestimonialStatus(testimonialId: string, status: "draft" | "pending" | "published" | "rejected") {
    setTestimonialMessage("");
    const { error } = await supabase.from("testimonials").update({ status }).eq("id", testimonialId);
    if (error) {
      setTestimonialMessage(error.message.includes("permission")
        ? "Record the client's publication permission and replace any sample wording before publishing."
        : "Could not update this testimonial. Please try again.");
      return;
    }
    setTestimonialMessage(status === "published" ? "Testimonial approved and published." : status === "rejected" ? "Submission declined." : "Testimonial saved as a draft.");
    await queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] });
    await queryClient.invalidateQueries({ queryKey: ["testimonials", "published"] });
  }

  async function deleteTestimonial(testimonialId: string) {
    if (!window.confirm("Delete this testimonial permanently?")) return;
    const { error } = await supabase.from("testimonials").delete().eq("id", testimonialId);
    if (error) {
      setTestimonialMessage("Could not delete this testimonial. Please try again.");
      return;
    }
    setTestimonialMessage("Testimonial deleted.");
    if (editingTestimonialId === testimonialId) cancelTestimonialEdit();
    await queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] });
    await queryClient.invalidateQueries({ queryKey: ["testimonials", "published"] });
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (loading) return <p className="p-10 text-center text-muted-foreground">Loading…</p>;
  if (!isAdmin) return <section className="px-5 py-20 text-center"><h1 className="text-2xl font-bold text-foreground">Team access only</h1></section>;

  const tabs: [Tab, string][] = [["enquiries", "Hire enquiries"], ["applications", "Job applications"], ["visitors", "Visitors"], ["support", "Support chats"], ["testimonials", "Testimonials"], ["team", "Team access"]];
  return <section className="bg-ocean-soft px-5 py-14 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold text-foreground">Team Dashboard</h1><div className="flex flex-wrap gap-2"><Button variant="hero" asChild><Link to="/admin/openings">Manage openings</Link></Button><Button variant="outline" onClick={signOut}>Sign out</Button></div></div>
      <div className="mt-6 flex flex-wrap gap-2">{tabs.map(([k, l]) => <Button key={k} variant={tab === k ? "ocean" : "outline"} onClick={() => setTab(k)}>{l}</Button>)}</div>
      {tab === "enquiries" && <Table head={["Date", "Name", "Company", "Phone", "Email", "Positions", "Levels", "Message", "Location (IP)"]}
        rows={(enquiries.data ?? []).map((r) => [fmt(r.created_at), r.name, r.company, r.phone, r.email, r.open_positions, (r.hiring_levels ?? []).join(", "), r.message, loc(r)])} />}
      {tab === "applications" && <Table head={["Date", "Job", "Name", "Phone", "Email", "Age", "Current location", "Experience", "Message", "Location (IP)"]}
        rows={(apps.data ?? []).map((r) => [fmt(r.created_at), r.job_title, r.name, r.phone, r.email, r.age, r.current_location, r.experience, r.message, loc(r)])} />}
      {tab === "visitors" && <Table head={["Date", "Page", "Device", "Location (IP)", "Network", "Came from"]}
        rows={(visits.data ?? []).map((r) => [fmt(r.created_at), r.path, r.device, loc(r), r.isp, r.referrer])} />}
      {tab === "support" && <div className="mt-6 grid gap-3">
        {(support.data ?? []).length === 0 && <p className="text-muted-foreground">No chats yet.</p>}
        {(support.data ?? []).map((c) => <div key={c.id} className="rounded-md border border-border bg-background p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="font-bold text-foreground">{c.status === "handoff" ? "Needs a person" : "Answered by assistant"} · {fmt(c.updated_at)}</p>
              <p className="text-sm text-muted-foreground">{c.contact_name ? `${c.contact_name} · ${c.contact_email}${c.contact_phone ? ` · ${c.contact_phone}` : ""}` : "Visitor did not leave contact details"}</p></div>
            <Button size="sm" variant="outline" onClick={() => setOpenChat(openChat === c.id ? null : c.id)}>{openChat === c.id ? "Hide chat" : `View chat (${(c.messages ?? []).length})`}</Button>
          </div>
          {openChat === c.id && <div className="mt-3 space-y-2 text-sm">{(c.messages ?? []).map((m: any, i: number) => <p key={i} className={m.role === "user" ? "font-semibold text-foreground" : "text-muted-foreground"}>{m.role === "user" ? "Visitor: " : "Assistant: "}{String(m.content).replace("[[HANDOFF]]", "")}</p>)}</div>}
        </div>)}
      </div>}
      {tab === "testimonials" && <div className="mt-8">
        <div className="max-w-3xl">
          <h2 className="text-xl font-bold text-foreground">Client testimonials</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Review visitor submissions, add drafts, and manage published testimonials. Only publish genuine wording after the client has agreed to its use. Starter examples are fictional drafts and cannot be published.</p>
          <form onSubmit={saveTestimonial} className="mt-5 grid gap-4 rounded-md border border-border bg-background p-4 sm:grid-cols-2">
            <h3 className="text-lg font-bold text-foreground sm:col-span-2">{editingTestimonialId ? "Edit testimonial" : "Add a testimonial draft"}</h3>
            <div><Label htmlFor="admin-testimonial-name">Client name</Label><Input id="admin-testimonial-name" required minLength={2} maxLength={120} value={testimonialForm.client_name} onChange={(event) => setTestimonialForm((form) => ({ ...form, client_name: event.target.value }))} /></div>
            <div><Label htmlFor="admin-testimonial-company">Company name</Label><Input id="admin-testimonial-company" required minLength={2} maxLength={160} value={testimonialForm.company_name} onChange={(event) => setTestimonialForm((form) => ({ ...form, company_name: event.target.value }))} /></div>
            <div className="sm:col-span-2"><Label htmlFor="admin-testimonial-industry">Industry</Label><Input id="admin-testimonial-industry" required minLength={2} maxLength={100} value={testimonialForm.industry} onChange={(event) => setTestimonialForm((form) => ({ ...form, industry: event.target.value }))} /></div>
            <div className="sm:col-span-2"><Label htmlFor="admin-testimonial-quote">Testimonial</Label><Textarea id="admin-testimonial-quote" required minLength={20} maxLength={2000} rows={4} value={testimonialForm.quote} onChange={(event) => setTestimonialForm((form) => ({ ...form, quote: event.target.value }))} /></div>
            <label className="flex items-start gap-3 rounded-md border border-border bg-muted/50 p-3 text-sm leading-6 text-muted-foreground sm:col-span-2">
              <Checkbox checked={testimonialPermission} onCheckedChange={(checked) => setTestimonialPermission(checked === true)} className="mt-1" />
              <span>The client has approved this genuine testimonial for publication.</span>
            </label>
            <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit" variant="hero" disabled={testimonialBusy}>{testimonialBusy ? "Saving…" : editingTestimonialId ? "Save changes" : "Add draft"}</Button>{editingTestimonialId && <Button type="button" variant="outline" onClick={cancelTestimonialEdit}>Cancel</Button>}</div>
          </form>
          {testimonialMessage && <p role="status" className="mt-3 text-sm font-semibold text-secondary">{testimonialMessage}</p>}
          {testimonials.isLoading && <p className="mt-5 text-sm text-muted-foreground">Loading testimonials…</p>}
          {testimonials.error && <p role="alert" className="mt-5 text-sm text-destructive">Could not load testimonials.</p>}
          {testimonials.data?.length === 0 && !testimonials.isLoading && <p className="mt-5 text-sm text-muted-foreground">No testimonials yet.</p>}
          <div className="mt-5 grid gap-4">
            {testimonials.data?.map((testimonial) => <article key={testimonial.id} className="rounded-md border border-border bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-foreground">{testimonial.client_name} · {testimonial.company_name}</h3><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold uppercase text-muted-foreground">{testimonial.status}</span>{testimonial.is_template && <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase text-primary">Sample draft</span>}</div>
                  <p className="mt-1 text-xs font-semibold uppercase text-secondary">{testimonial.industry}</p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{testimonial.quote}</p>
                  {(testimonial.is_template || testimonial.quote.startsWith("Starter template:")) && <p className="mt-2 text-sm font-semibold text-primary">Replace this sample wording with a genuine client-approved review before publishing.</p>}
                  <p className="mt-3 text-xs text-muted-foreground">{testimonial.permission_to_publish ? "Client publication permission recorded" : "Client publication permission not recorded"}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                <Button type="button" size="sm" variant="outline" onClick={() => startTestimonialEdit(testimonial)}>Edit</Button>
                {testimonial.status !== "published" && <Button type="button" size="sm" variant="hero" disabled={testimonial.is_template || !testimonial.permission_to_publish || testimonial.quote.startsWith("Starter template:")} title={testimonial.is_template || testimonial.quote.startsWith("Starter template:") ? "Replace the fictional sample with a genuine client-approved review first." : !testimonial.permission_to_publish ? "Record the client's permission first." : undefined} onClick={() => void updateTestimonialStatus(testimonial.id, "published")}>Approve & publish</Button>}
                {testimonial.status !== "rejected" && testimonial.status !== "published" && <Button type="button" size="sm" variant="outline" onClick={() => void updateTestimonialStatus(testimonial.id, "rejected")}>Decline</Button>}
                {testimonial.status === "published" && <Button type="button" size="sm" variant="outline" onClick={() => void updateTestimonialStatus(testimonial.id, "draft")}>Unpublish</Button>}
                {!testimonial.is_template && testimonial.status === "rejected" && <Button type="button" size="sm" variant="outline" onClick={() => void updateTestimonialStatus(testimonial.id, "pending")}>Restore to review</Button>}
                {testimonial.is_template && <Button type="button" size="sm" variant="outline" onClick={() => void updateTestimonialStatus(testimonial.id, "draft")}>Keep as draft</Button>}
                <Button type="button" size="sm" variant="ghost" onClick={() => void deleteTestimonial(testimonial.id)}>Delete</Button>
              </div>
            </article>)}
          </div>
        </div>
      </div>}
      {tab === "team" && <div className="mt-8 max-w-2xl">
        <h2 className="text-xl font-bold text-foreground">Invite a teammate</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Invited teammates can manage job openings. Visitor, applicant, enquiry, and support details stay administrator-only.</p>
        <form onSubmit={addInvite} className="mt-5 flex flex-wrap items-end gap-3 rounded-md border border-border bg-background p-4">
          <div className="min-w-56 flex-1"><Label htmlFor="invite-email">Work email</Label><Input id="invite-email" type="email" required maxLength={200} value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} className="mt-2" placeholder="teammate@company.com" /></div>
          <Button type="submit" variant="hero" disabled={inviteBusy}>{inviteBusy ? "Adding…" : "Add invitation"}</Button>
        </form>
        {inviteMessage && <p role="status" className="mt-3 text-sm font-semibold text-secondary">{inviteMessage}</p>}
        <h3 className="mt-8 font-bold text-foreground">Pending invitations</h3>
        {invites.isLoading && <p className="mt-3 text-sm text-muted-foreground">Loading invitations…</p>}
        {invites.error && <p role="alert" className="mt-3 text-sm text-destructive">Could not load invitations.</p>}
        {!invites.isLoading && !invites.error && invites.data?.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No pending invitations.</p>}
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {invites.data?.map((invite) => <li key={invite.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span><span className="block font-semibold text-foreground">{invite.email}</span><span className="text-xs text-muted-foreground">Added {fmt(invite.created_at)}</span></span><Button type="button" size="sm" variant="outline" onClick={() => removeInvite(invite.id)}>Remove</Button></li>)}
        </ul>
      </div>}
    </div>
  </section>;
}
