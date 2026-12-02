import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isOwnerOrAdmin } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/server";

const UpsertUserRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["owner", "admin", "front_desk"]),
  displayName: z.string().max(100).optional(),
});

export async function POST(request: NextRequest) {
  const session = await getAdminSession(request);
  if (!session.authorized || !isOwnerOrAdmin(session.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only owner or admin can manage user roles." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = UpsertUserRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user role payload" }, { status: 400 });
  }

  if (session.isDemoMode) {
    return NextResponse.json({
      userRole: {
        user_id: parsed.data.userId,
        role: parsed.data.role,
        display_name: parsed.data.displayName || "Staff User",
      },
    });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("user_roles")
    .upsert({
      user_id: parsed.data.userId,
      role: parsed.data.role,
      display_name: parsed.data.displayName || null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ userRole: data });
}
