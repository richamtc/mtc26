import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const token = z.string().regex(/^[a-zA-Z0-9-]{20,64}$/);

export const getSupportHistory = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token }).parse(d))
  .handler(async ({ data }) => {
    const { getAdmin } = await import("./support-chat.server");
    const db = await getAdmin();
    const { data: row } = await db.from("support_conversations").select("messages, status").eq("visitor_token", data.token).maybeSingle();
    return { messages: ((row?.messages ?? []) as { role: "user" | "assistant"; content: string }[]).map((m) => ({ role: m.role, content: m.content })), status: row?.status ?? "open" };
  });

export const requestHumanHandoff = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    token,
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(200),
    phone: z.string().trim().max(30).optional().default(""),
    note: z.string().trim().max(1000).optional().default(""),
  }).parse(d))
  .handler(async ({ data }) => {
    const { getAdmin } = await import("./support-chat.server");
    const db = await getAdmin();
    const fields = { status: "handoff", contact_name: data.name, contact_email: data.email, contact_phone: data.phone || null, handoff_note: data.note || null, updated_at: new Date().toISOString() };
    const { data: row } = await db.from("support_conversations").select("id").eq("visitor_token", data.token).maybeSingle();
    const { error } = row
      ? await db.from("support_conversations").update(fields).eq("id", row.id)
      : await db.from("support_conversations").insert({ visitor_token: data.token, ...fields });
    if (error) throw new Error("Could not send your request. Please use WhatsApp instead.");
    return { ok: true };
  });
