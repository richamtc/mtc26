import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Set once email domain setup is complete (e.g. "notify.yourdomain.com").
// Until then enquiries are still stored for the team; only the email copy is skipped.
const SENDER_DOMAIN = process.env["EMAIL_SENDER_DOMAIN"] ?? "";
const TEAM_INBOX = "mywaytechnicals@gmail.com";

const LEVELS = ["Junior", "Middle", "Senior"] as const;

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  company: z.string().trim().min(2, "Please enter your company name").max(150),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number"),
  openPositions: z.number().int().min(1, "At least 1 position").max(10000),
  hiringLevels: z.array(z.enum(LEVELS)).min(1, "Select at least one hiring level"),
  message: z.string().trim().max(2000).optional().default(""),
});

export type HireEnquiryInput = z.infer<typeof enquirySchema>;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const submitHireEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { getVisitorInfo } = await import("./visitor-geo.server");
    const v = await getVisitorInfo();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: row, error } = await supabaseAdmin
      .from("hire_enquiries")
      .insert({
        name: data.name, company: data.company, phone: data.phone, email: data.email,
        open_positions: data.openPositions, hiring_levels: data.hiringLevels,
        message: data.message || null,
        ip: v.ip, city: v.city, region: v.region, country: v.country, user_agent: v.userAgent,
      })
      .select("id")
      .single();

    if (error || !row) {
      console.error("[hire-enquiry] insert failed:", error);
      throw new Error("Could not submit your enquiry. Please try again or reach us on WhatsApp.");
    }

    // Best-effort email copy to the team inbox; delivery needs a verified sender domain.
    if (SENDER_DOMAIN) {
      const submittedAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" });
      const rows: [string, string][] = [
        ["Contact person", data.name],
        ["Company", data.company],
        ["Email", data.email],
        ["Phone", data.phone],
        ["Open positions", String(data.openPositions)],
        ["Hiring levels", data.hiringLevels.join(", ")],
        ["Details", data.message || "—"],
        ["Visitor location", [v.city, v.region, v.country].filter(Boolean).join(", ") || "—"],
        ["Submitted", `${submittedAt} (IST)`],
      ];
      const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
  <h2 style="color:#0077b6;margin:0 0 16px">New hire-talent enquiry — Myway website</h2>
  <table style="border-collapse:collapse;width:100%">${rows
    .map(
      ([k, val]) =>
        `<tr><td style="border:1px solid #e5e7eb;padding:8px 12px;font-weight:bold;color:#111;width:150px">${k}</td><td style="border:1px solid #e5e7eb;padding:8px 12px;color:#111">${esc(val).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}
  </table>
  <p style="color:#6b7280;font-size:12px;margin-top:16px">Sent from the "Hire talent" form on the Myway Technical Consultants website.</p>
</div>`;
      try {
        const { sendLovableEmail } = await import("@lovable.dev/email-js");
        await sendLovableEmail(
          {
            to: TEAM_INBOX,
            from: `Myway Website <noreply@${SENDER_DOMAIN}>`,
            sender_domain: SENDER_DOMAIN,
            reply_to: data.email,
            subject: `New hire-talent enquiry: ${data.company} — ${data.openPositions} open position${data.openPositions === 1 ? "" : "s"}`,
            html,
            text: rows.map(([k, val]) => `${k}: ${val}`).join("\n"),
            purpose: "transactional",
            idempotency_key: `hire-enquiry-${row.id}`,
          },
          { apiKey: process.env["LOVABLE_API_KEY"]! },
        );
      } catch (e) {
        console.error("[hire-enquiry] email send failed (enquiry still stored):", e);
      }
    } else {
      console.error("[hire-enquiry] EMAIL_SENDER_DOMAIN not configured; enquiry stored, email skipped.");
    }

    return { ok: true as const };
  });
