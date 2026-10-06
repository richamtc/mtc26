import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { matchResume } from "./resume-match.server";

export const checkResumeMatch = createServerFn({ method: "POST" })
  .validator((data) =>
    z.object({ jd: z.string().trim().min(30).max(8000), resume: z.string().trim().min(100).max(20000) }).parse(data),
  )
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, result: await matchResume(data.jd, data.resume) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Something went wrong." };
    }
  });
