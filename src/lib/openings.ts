import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Opening = {
  id: string;
  title: string;
  industry: string;
  location: string;
  experience: string;
  employment_type: string;
  positions: string;
  summary: string;
  skills: string[];
  responsibilities: string[];
  is_published: boolean;
  created_at: string;
};

export type NewOpening = Omit<Opening, "id" | "created_at" | "is_published">;

export async function publishOpening(o: NewOpening) {
  const { data } = await supabase.auth.getUser();
  const { error } = await supabase.from("job_openings").insert({ ...o, created_by: data.user?.id ?? null });
  if (error) throw new Error(error.message);
}

/** Session-aware admin check for showing team-only controls (database rules enforce real access). */
export function useIsAdmin() {
  const [state, setState] = useState<{ loading: boolean; isAdmin: boolean; isTeam: boolean; signedIn: boolean }>({ loading: true, isAdmin: false, isTeam: false, signedIn: false });
  useEffect(() => {
    let active = true;
    async function check() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) { if (active) setState({ loading: false, isAdmin: false, isTeam: false, signedIn: false }); return; }
      const [{ data: admin }, { data: member }] = await Promise.all([
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
        supabase.rpc("has_role", { _user_id: user.id, _role: "user" }),
      ]);
      if (active) setState({ loading: false, isAdmin: !!admin, isTeam: !!admin || !!member, signedIn: true });
    }
    check();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") check();
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);
  return state;
}

export const splitLines = (s: string) => s.split(/\n|,/).map((x) => x.trim()).filter(Boolean);
