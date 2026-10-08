import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const trackVisit = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ path: z.string().max(300), referrer: z.string().max(500).optional() }).parse(d))
  .handler(async ({ data }) => {
    const { getVisitorInfo, deviceFrom } = await import("./visitor-geo.server");
    const v = await getVisitorInfo();
    const device = deviceFrom(v.userAgent);
    if (device === "Bot") return { ok: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("page_visits").insert({
      path: data.path, referrer: data.referrer || null, user_agent: v.userAgent, device,
      ip: v.ip, country: v.country, region: v.region, city: v.city, isp: v.isp,
    });
    return { ok: true };
  });

const appSchema = z.object({
  openingId: z.string().uuid().optional(),
  jobTitle: z.string().trim().min(1).max(200),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(200),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, "Please enter a valid phone number"),
  age: z.number().int().min(16, "Age must be 16+").max(80).optional(),
  location: z.string().trim().max(150).optional(),
  experience: z.string().trim().max(100).optional(),
  message: z.string().trim().max(2000).optional(),
});

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => appSchema.parse(d))
  .handler(async ({ data }) => {
    const { getVisitorInfo } = await import("./visitor-geo.server");
    const v = await getVisitorInfo();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("job_applications").insert({
      opening_id: data.openingId ?? null, job_title: data.jobTitle, name: data.name, email: data.email, phone: data.phone,
      age: data.age ?? null, current_location: data.location || null, experience: data.experience || null, message: data.message || null,
      ip: v.ip, country: v.country, region: v.region, city: v.city, user_agent: v.userAgent,
    });
    if (error) throw new Error("Could not submit your application. Please try again.");
    return { ok: true };
  });
