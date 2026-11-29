import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminProfile {
  role: "editor" | "admin";
  display_name: string;
  email: string | null;
}

export type AdminSession =
  | { state: "unconfigured" }
  | { state: "unauthenticated" }
  | { state: "forbidden" }
  | {
      state: "ok";
      supabase: SupabaseClient;
      user: User;
      profile: AdminProfile;
    };

export async function getAdminSession(): Promise<AdminSession> {
  if (!isSupabaseConfigured) return { state: "unconfigured" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { state: "unconfigured" };

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return { state: "unauthenticated" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, display_name, email")
    .eq("id", user.id)
    .maybeSingle<AdminProfile>();

  if (profileError || !profile || profile.role !== "admin") {
    if (profileError) console.error("getAdminSession:", profileError.message);
    return { state: "forbidden" };
  }

  return { state: "ok", supabase, user, profile };
}

export async function requireAdminPage() {
  const session = await getAdminSession();
  if (session.state === "unauthenticated") redirect("/admin/login");
  if (session.state === "forbidden") redirect("/admin/login?error=sin-permisos");
  if (session.state === "unconfigured") redirect("/admin/login?error=sin-configurar");
  return session;
}

export async function requireAdminAction() {
  const session = await getAdminSession();
  return session.state === "ok" ? session : null;
}
