import { NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/availability";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { UserRole } from "@/types/database";

export interface AdminSessionContext {
  authorized: boolean;
  userId: string | null;
  email: string | null;
  role: UserRole | null;
  isDemoMode: boolean;
  error?: string;
}

export async function getAdminSession(
  request?: NextRequest
): Promise<AdminSessionContext> {
  const isDev = process.env.NODE_ENV === "development";
  const devOverride = request?.headers.get("x-dev-role") as UserRole | null;
  const validDevRole =
    isDev &&
    devOverride &&
    ["owner", "admin", "front_desk"].includes(devOverride)
      ? devOverride
      : null;

  if (!isSupabaseConfigured()) {
    if (isDev) {
      return {
        authorized: true,
        userId: "dev-local-user",
        email: "dev@nonoteruchiangmai.com",
        role: validDevRole || "owner",
        isDemoMode: true,
      };
    }
    return {
      authorized: false,
      userId: null,
      email: null,
      role: null,
      isDemoMode: false,
      error: "Supabase is not configured.",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        authorized: false,
        userId: null,
        email: null,
        role: null,
        isDemoMode: false,
        error: "Authentication required.",
      };
    }

    const admin = createAdminClient();
    const { data: roleRow, error: roleError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (roleError || !roleRow) {
      return {
        authorized: false,
        userId: user.id,
        email: user.email || null,
        role: null,
        isDemoMode: false,
        error: "No staff role assigned to this account.",
      };
    }

    const dbRole = roleRow.role as UserRole;
    return {
      authorized: true,
      userId: user.id,
      email: user.email || null,
      role: validDevRole || dbRole,
      isDemoMode: false,
    };
  } catch (err) {
    return {
      authorized: false,
      userId: null,
      email: null,
      role: null,
      isDemoMode: false,
      error: err instanceof Error ? err.message : "Auth check failed.",
    };
  }
}

export function isOwnerOrAdmin(role: UserRole | null): boolean {
  return role === "owner" || role === "admin";
}
