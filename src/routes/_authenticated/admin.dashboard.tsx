import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/openings";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  head: () => ({ meta: [{ title: "Team Dashboard — Myway" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

type Tab = "visitors" | "enquiries" | "applications" | "support";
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
  const [tab, setTab] = useState<Tab>("enquiries");
  const visits = useRows<any>("page_visits", isAdmin && tab === "visitors");
  const enquiries = useRows<any>("hire_enquiries", isAdmin && tab === "enquiries");
  const apps = useRows<any>("job_applications", isAdmin && tab === "applications");
  const support = useRows<any>("support_conversations", isAdmin && tab === "support");
  const [openChat, setOpenChat] = useState<string | null>(null);

  if (loading) return <p className="p-10 text-center text-muted-foreground">Loading…</p>;
  if (!isAdmin) return <section className="px-5 py-20 text-center"><h1 className="text-2xl font-bold text-foreground">Team access only</h1></section>;

  const tabs: [Tab, string][] = [["enquiries", "Hire enquiries"], ["applications", "Job applications"], ["visitors", "Visitors"], ["support", "Support chats"]];
  return <section className="bg-ocean-soft px-5 py-14 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold text-foreground">Team Dashboard</h1><Button variant="hero" asChild><Link to="/admin/openings">Manage openings</Link></Button></div>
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
    </div>
  </section>;
}
