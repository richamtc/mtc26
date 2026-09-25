import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateHiringBrief } from "./hiring-brief.server";

export const createHiringBrief = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ needs: z.string().trim().min(20).max(3000) }).parse(data))
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, brief: await generateHiringBrief(data.needs) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Something went wrong." };
    }
  });
