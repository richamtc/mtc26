import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { trackVisit } from "@/lib/tracking.functions";

export function VisitTracker() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const track = useServerFn(trackVisit);
  useEffect(() => {
    if (path.startsWith("/admin") || path.startsWith("/auth")) return;
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined;
    track({ data: { path, referrer: ref } }).catch(() => {});
  }, [path, track]);
  return null;
}
