import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VoiceInput({ onText }: { onText: (text: string) => void }) {
  const [state, setState] = useState<"idle" | "recording" | "busy">("idle");
  const [error, setError] = useState("");
  const [secs, setSecs] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = () => {
    if (timer.current) clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  useEffect(() => () => { rec.current?.state === "recording" && rec.current.stop(); cleanup(); }, []);

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Your browser doesn't support voice recording.");
      return;
    }
    try {
      // Browser shows its microphone permission prompt here.
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setError("Microphone permission was denied. Please allow mic access in your browser and try again.");
      return;
    }
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
    const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = async () => {
      cleanup();
      const type = ((r.mimeType || "audio/webm").split(";")[0] ?? "audio/webm").replace("video/", "audio/");
      const blob = new Blob(chunks, { type });
      if (!blob.size) { setState("idle"); setError("No audio was recorded."); return; }
      setState("busy");
      try {
        const fd = new FormData();
        fd.append("file", new File([blob], `recording.${type.split("/")[1] === "mp4" ? "m4a" : type.split("/")[1]}`, { type }));
        const res = await fetch("/api/transcribe", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.text) throw new Error(data.error || "Could not convert the recording.");
        onText(data.text);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not convert the recording.");
      } finally {
        setState("idle");
      }
    };
    rec.current = r;
    r.start();
    setSecs(0);
    timer.current = setInterval(() => setSecs((s) => {
      if (s + 1 >= 300) r.state === "recording" && r.stop();
      return s + 1;
    }), 1000);
    setState("recording");
  }

  const stop = () => rec.current?.state === "recording" && rec.current.stop();

  return <div className="flex flex-col gap-1">
    {state === "recording"
      ? <Button type="button" variant="destructive" onClick={stop}><Square />Stop · {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</Button>
      : <Button type="button" variant="outline" onClick={start} disabled={state === "busy"}>
          {state === "busy" ? <><Loader2 className="animate-spin" />Converting to English…</> : <><Mic />Speak (any language)</>}
        </Button>}
    {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
  </div>;
}
