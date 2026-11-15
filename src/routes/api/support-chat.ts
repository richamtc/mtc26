import { createFileRoute } from "@tanstack/react-router";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { buildSystemPrompt, getAdmin, type ChatMsg } from "@/lib/support-chat.server";

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

export const Route = createFileRoute("/api/support-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => null)) as { token?: string; message?: string } | null;
        const token = body?.token?.trim() ?? "";
        const message = body?.message?.trim() ?? "";
        if (!/^[a-zA-Z0-9-]{20,64}$/.test(token) || !message || message.length > 2000) return json({ error: "Invalid message." }, 400);
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return json({ error: "Chat is not configured." }, 500);
        const db = await getAdmin();
        const { data: existing } = await db.from("support_conversations").select("id, messages").eq("visitor_token", token).maybeSingle();
        const history = ((existing?.messages as ChatMsg[] | null) ?? []).slice(-30);
        const userMsg: ChatMsg = { role: "user", content: message, at: new Date().toISOString() };
        const all = [...history, userMsg];
        let convId = existing?.id;
        if (convId) {
          const { error } = await db.from("support_conversations").update({ messages: all, updated_at: userMsg.at }).eq("id", convId);
          if (error) return json({ error: "Could not save your message." }, 500);
        } else {
          const { data, error } = await db.from("support_conversations").insert({ visitor_token: token, messages: all }).select("id").single();
          if (error || !data) return json({ error: "Could not save your message." }, 500);
          convId = data.id;
        }
        const provider = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
        });
        const result = streamText({
          model: provider.responses("openai/gpt-6-astra"),
          system: await buildSystemPrompt(),
          messages: all.map((m) => ({ role: m.role, content: m.content })),
          abortSignal: request.signal,
          providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] } },
          onFinish: async ({ text }) => {
            const reply: ChatMsg = { role: "assistant", content: text, at: new Date().toISOString() };
            const { error } = await db.from("support_conversations").update({ messages: [...all, reply], updated_at: reply.at }).eq("id", convId!);
            if (error) console.error("support chat save failed", error.message);
          },
          onError: ({ error }) => console.error("support chat AI error", error),
        });
        return result.toTextStreamResponse();
      },
    },
  },
});
