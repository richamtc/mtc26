import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, FileSearch, Loader2, MinusCircle, Upload, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { checkResumeMatch } from "@/lib/resume-match.functions";
import type { ResumeMatch } from "@/lib/resume-match.server";
import type { Opening } from "@/lib/openings";

export function openingToJd(o: Opening) {
  return [
    `Title: ${o.title}`, `Industry: ${o.industry}`, `Location: ${o.location}`, `Experience: ${o.experience}`,
    `Type: ${o.employment_type}`, o.summary && `Summary: ${o.summary}`,
    o.skills.length && `Key skills: ${o.skills.join(", ")}`,
    o.responsibilities.length && `Responsibilities:\n- ${o.responsibilities.join("\n- ")}`,
  ].filter(Boolean).join("\n");
}

async function extractText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const pdfjs = await import("pdfjs-dist");
    const worker = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
    pdfjs.GlobalWorkerOptions.workerSrc = worker;
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    let out = "";
    for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
      const page = await doc.getPage(i);
      const c = await page.getTextContent();
      out += c.items.map((it) => ("str" in it ? it.str : "")).join(" ") + "\n";
    }
    return out;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const r = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return r.value;
  }
  if (name.endsWith(".txt")) return file.text();
  throw new Error("Please upload a PDF, Word (.docx) or .txt file — or paste the resume text.");
}

export function ResumeMatchDialog({ jd: initialJd, title, editableJd = false, trigger }: { jd: string; title: string; editableJd?: boolean; trigger?: React.ReactNode }) {
  const run = useServerFn(checkResumeMatch);
  const [jd, setJd] = useState(initialJd);
  const [resume, setResume] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResumeMatch | null>(null);

  async function onFile(f?: File) {
    if (!f) return;
    setError("");
    if (f.size > 5 * 1024 * 1024) return setError("File is too large (max 5 MB).");
    try { const t = await extractText(f); setResume(t.trim().slice(0, 20000)); setFileName(f.name); if (t.trim().length < 100) setError("We couldn't read enough text from this file (scanned PDFs aren't supported). Please paste the resume text."); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read file."); }
  }

  async function check() {
    setError(""); setResult(null);
    if (jd.trim().length < 30) return setError("The job description is too short.");
    if (resume.trim().length < 100) return setError("Please attach a resume or paste at least a few lines of it.");
    setBusy(true);
    const r = await run({ data: { jd, resume } }).catch(() => ({ ok: false as const, error: "Could not check the match. Please try again." }));
    setBusy(false);
    if (r.ok) setResult(r.result); else setError(r.error);
  }

  const tone = (s: number) => (s >= 75 ? "text-secondary" : s >= 50 ? "text-primary" : "text-destructive");

  return <Dialog onOpenChange={(o) => { if (o) setJd(initialJd); }}>
    <DialogTrigger asChild>{trigger ?? <Button variant="ocean"><FileSearch />Check your profile matching %</Button>}</DialogTrigger>
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader><DialogTitle>Profile match — {title}</DialogTitle><DialogDescription>Attach a resume and our AI compares it with the primary requirements of this job. Your resume isn't stored.</DialogDescription></DialogHeader>
      {editableJd && <div><Label>Job description</Label><Textarea className="mt-2" rows={6} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste any job description…" /></div>}
      <div className="grid gap-3">
        <Label>Resume</Label>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background/60 p-4 text-sm font-semibold text-foreground hover:border-primary">
          <Upload className="size-4 text-secondary" />{fileName || "Upload PDF, DOCX or TXT"}
          <input type="file" accept=".pdf,.docx,.txt" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        <Textarea rows={5} value={resume} onChange={(e) => setResume(e.target.value)} placeholder="…or paste the resume text here" />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button variant="hero" onClick={check} disabled={busy}>{busy ? <><Loader2 className="animate-spin" />Analysing…</> : "Check match"}</Button>
      </div>
      {result && <div className="mt-2 grid gap-4 rounded-md border border-glass-border bg-glass p-5 shadow-soft">
        <div className="flex items-center gap-5">
          <div className={`text-5xl font-extrabold ${tone(result.score)}`}>{result.score}%</div>
          <div><p className="font-bold text-foreground">{result.verdict}</p><p className="text-sm text-muted-foreground">{result.summary}</p></div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${result.score}%` }} /></div>
        {result.breakdown.length > 0 && <ul className="grid gap-2">{result.breakdown.map((b) => <li key={b.requirement} className="flex gap-2 text-sm">
          {b.status === "Met" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary" /> : b.status === "Partial" ? <MinusCircle className="mt-0.5 size-4 shrink-0 text-primary" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />}
          <span><b className="text-foreground">{b.requirement}</b> <span className="text-muted-foreground">— {b.note}</span></span></li>)}</ul>}
        {result.missing.length > 0 && <div><p className="text-sm font-bold text-foreground">Gaps</p><p className="text-sm text-muted-foreground">{result.missing.join(" · ")}</p></div>}
        {result.advice.length > 0 && <ul className="list-disc pl-5 text-sm text-muted-foreground">{result.advice.map((a) => <li key={a}>{a}</li>)}</ul>}
      </div>}
    </DialogContent>
  </Dialog>;
}
