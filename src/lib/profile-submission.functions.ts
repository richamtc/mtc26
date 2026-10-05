import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Set this to the verified sender domain once email domain setup is complete
// (e.g. "notify.yourdomain.com"). Until then, sends fail gracefully and the
// visitor sees a friendly error.
const SENDER_DOMAIN = process.env["EMAIL_SENDER_DOMAIN"] ?? "";
const TEAM_INBOX = "mywaytechnicals@gmail.com";

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(30),
  location: z.string().trim().min(1, "Location is required").max(120),
  industry: z.string().trim().min(1, "Industry is required").max(120),
  experience: z.string().trim().min(1, "Experience is required").max(30),
  message: z.string().trim().max(2000).optional().default(""),
});

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const submitProfile = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => profileSchema.parse(data))
  .handler(async ({ data }) => {
    if (!SENDER_DOMAIN) {
      console.error("[profile-submission] EMAIL_SENDER_DOMAIN is not configured; email domain setup is incomplete.");
      return { ok: false as const, error: "We couldn't send your profile right now. Please try again shortly, or reach us on WhatsApp." };
    }

    const submittedAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" });
    const rows: [string, string][] = [
      ["Name", data.name],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Location", data.location],
      ["Industry", data.industry],
      ["Experience", data.experience],
      ["Message", data.message || "—"],
      ["Submitted", `${submittedAt} (IST)`],
    ];
    const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
  <h2 style="color:#0077b6;margin:0 0 16px">New candidate profile — Myway website</h2>
  <table style="border-collapse:collapse;width:100%">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="border:1px solid #e5e7eb;padding:8px 12px;font-weight:bold;color:#111;width:140px">${k}</td><td style="border:1px solid #e5e7eb;padding:8px 12px;color:#111">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}
  </table>
  <p style="color:#6b7280;font-size:12px;margin-top:16px">Sent from the "Submit your profile" form on the Myway Technical Consultants website.</p>
</div>`;
    const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

    try {
      const { sendLovableEmail } = await import("@lovable.dev/email-js");
      await sendLovableEmail(
        {
          to: TEAM_INBOX,
          from: `Myway Website <noreply@${SENDER_DOMAIN}>`,
          sender_domain: SENDER_DOMAIN,
          reply_to: data.email,
          subject: `New candidate profile: ${data.name} — ${data.industry}`,
          html,
          text,
          purpose: "transactional",
          idempotency_key: `profile-${data.email}-${Date.now()}`,
        },
        { apiKey: process.env["LOVABLE_API_KEY"]! },
      );
      return { ok: true as const };
    } catch (e) {
      console.error("[profile-submission] send failed:", e);
      return { ok: false as const, error: "We couldn't send your profile right now. Please try again shortly, or reach us on WhatsApp." };
    }
  });
