import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { Headset, Loader2, Send, UserRound, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSupportHistory, requestHumanHandoff } from "@/lib/support-chat.functions";

const MARKER = "[[HANDOFF]]";
type Msg = { role: "user" | "assistant"; content: string };
const KEY = "myway-support-token";
const clean = (s: string) => s.replace(MARKER, "").trim();

export function SupportChat() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [showHandoff, setShowHandoff] = useState(false);
  const [handoffDone, setHandoffDone] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const loadHistory = useServerFn(getSupportHistory);
  const handoff = useServerFn(requestHumanHandoff);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let t = localStorage.getItem(KEY);
    if (!t) { t = crypto.randomUUID(); localStorage.setItem(KEY, t); }
    setToken(t);
  }, []);
  useEffect(() => {
    if (!open || !token) return;
    loadHistory({ data: { token } }).then((h) => { setMsgs(h.messages); setHandoffDone(h.status === "handoff"); }).catch(() => {});
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [open, token, loadHistory]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [msgs, busy, showHandoff]);

  const needsPerson = showHandoff || msgs.some((m) => m.role === "assistant" && m.content.includes(MARKER));

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput(""); setErr(""); setBusy(true);
    setMsgs((m) => [...m, { role: "user", content: text }, { role: "assistant", content: "" }]);
    try {
      const res = await fetch("/api/support-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, message: text }) });
      if (!res.ok || !res.body) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Something went wrong.");
      const reader = res.body.getReader(); const dec = new TextDecoder(); let acc = "";
      for (;;) { const { done, value } = await reader.read(); if (done) break; acc += dec.decode(value, { stream: true });
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]); }
      if (!acc.trim()) throw new Error("The assistant couldn't answer right now.");
    } catch (e2) {
      setMsgs((m) => m.slice(0, -1));
      setErr(e2 instanceof Error ? e2.message : "Something went wrong.");
      setShowHandoff(true);
    } finally { setBusy(false); inputRef.current?.focus(); }
  }

  async function submitHandoff(e: FormEvent) {
    e.preventDefault(); setErr("");
    try { await handoff({ data: { token, ...contact, note: msgs.filter((m) => m.role === "user").slice(-1)[0]?.content ?? "" } }); setHandoffDone(true); }
    catch { setErr("Couldn't send your request. Please use WhatsApp below."); }
  }

  const summary = msgs.filter((m) => m.role === "user").slice(-3).map((m) => m.content).join(" | ");
  const waLink = `https://wa.me/918743863895?text=${encodeURIComponent(`Hi Myway team, I need help from a person. My question: ${summary || "(support chat)"}`)}`;

  return <>
    {!open && <button onClick={() => setOpen(true)} aria-label="Open support chat" className="fixed bottom-24 right-5 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground shadow-soft transition-transform hover:-translate-y-1"><Headset className="size-5" />Ask us</button>}
    {open && <div role="dialog" aria-label="Support chat" className="fixed bottom-5 right-5 z-[60] flex h-[min(600px,calc(100vh-2.5rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft">
      <div className="flex items-center justify-between bg-secondary px-4 py-3 text-secondary-foreground">
        <div className="flex items-center gap-2"><Headset className="size-5" /><div><p className="font-bold leading-tight">Myway Support</p><p className="text-xs opacity-80">Answers about our services & openings</p></div></div>
        <button onClick={() => setOpen(false)} aria-label="Close chat"><X className="size-5" /></button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {msgs.length === 0 && <p className="text-muted-foreground">Hi! Ask about our recruitment services, industries, or current job openings. If I'm not sure, I'll connect you with our team.</p>}
        {msgs.map((m, i) => m.role === "user"
          ? <div key={i} className="ml-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 text-primary-foreground">{m.content}</div>
          : <div key={i} className="max-w-[95%] text-foreground [&_a]:text-secondary [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_p]:my-1">{m.content ? <ReactMarkdown>{clean(m.content)}</ReactMarkdown> : <Loader2 className="size-4 animate-spin text-muted-foreground" />}</div>)}
        {needsPerson && !busy && <div className="rounded-lg border border-primary/40 bg-muted p-3">
          {handoffDone ? <p className="font-semibold text-foreground">Thanks — our team has your request and will contact you shortly.</p> : <>
            <p className="font-semibold text-foreground">Talk to a person</p>
            <form onSubmit={submitHandoff} className="mt-2 space-y-2">
              <Input required placeholder="Your name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
              <Input required type="email" placeholder="Email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
              <Input placeholder="Phone (optional)" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
              <Button type="submit" size="sm" className="w-full"><UserRound />Ask the team to contact me</Button>
            </form></>}
          <Button asChild size="sm" variant="outline" className="mt-2 w-full"><a href={waLink} target="_blank" rel="noreferrer">Continue on WhatsApp</a></Button>
        </div>}
        {err && <p className="text-destructive">{err}</p>}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
        <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question…" maxLength={2000} />
        <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send">{busy ? <Loader2 className="animate-spin" /> : <Send />}</Button>
      </form>
      {!needsPerson && msgs.length > 0 && <button onClick={() => setShowHandoff(true)} className="pb-2 text-xs text-muted-foreground underline">Talk to a person</button>}
    </div>}
  </>;
}
