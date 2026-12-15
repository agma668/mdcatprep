import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getAdminUser } from "@/lib/auth";
import { runQuestionsQuery } from "@/lib/questions-api-core";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await runQuestionsQuery(searchParams, {
    getActor: async () => {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const admin = await getAdminUser();
      return { id: user.id, isAdmin: Boolean(admin && admin.id === user.id) };
    },
    fetchRows: async (plan) => {
      const service = createServiceClient();
      const { data, error } = await service
        .from("questions")
        .select(plan.columns)
        .eq("status", plan.status)
        .order("created_at", { ascending: false })
        .limit(plan.limit);
      return { rows: (data ?? []) as unknown as Record<string, unknown>[], error: error?.message ?? null };
    },
  });

  return NextResponse.json(result.body, {
    status: result.httpStatus,
    headers: { "Cache-Control": "private, no-store" },
  });
}
