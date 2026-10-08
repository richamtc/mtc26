import { getRequest } from "@tanstack/react-start/server";

export type VisitorInfo = { ip: string | null; country: string | null; region: string | null; city: string | null; isp: string | null; userAgent: string | null };

export async function getVisitorInfo(): Promise<VisitorInfo> {
  const req = getRequest();
  const h = req?.headers;
  const ip = h?.get("cf-connecting-ip") || h?.get("x-real-ip") || h?.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cf = (req as any)?.cf as { country?: string; region?: string; city?: string; asOrganization?: string } | undefined;
  const info: VisitorInfo = {
    ip,
    country: cf?.country || h?.get("cf-ipcountry") || null,
    region: cf?.region || null,
    city: cf?.city || h?.get("cf-ipcity") || null,
    isp: cf?.asOrganization || null,
    userAgent: h?.get("user-agent")?.slice(0, 400) || null,
  };
  if (ip && (!info.city || !info.country) && !/^(127\.|10\.|192\.168\.|::1)/.test(ip)) {
    try {
      const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,region,city,connection`);
      const j = (await r.json()) as { success?: boolean; country?: string; region?: string; city?: string; connection?: { isp?: string } };
      if (j.success) {
        info.country ||= j.country ?? null;
        info.region ||= j.region ?? null;
        info.city ||= j.city ?? null;
        info.isp ||= j.connection?.isp ?? null;
      }
    } catch { /* geo lookup is best-effort */ }
  }
  return info;
}

export function deviceFrom(ua: string | null) {
  if (!ua) return null;
  if (/bot|crawl|spider|slurp/i.test(ua)) return "Bot";
  if (/ipad|tablet/i.test(ua)) return "Tablet";
  if (/mobi|android|iphone/i.test(ua)) return "Mobile";
  return "Desktop";
}
