import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { listRegistrations } from "@/lib/registrations";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;

  const status = req.nextUrl.searchParams.get("status") ?? "all";
  const search = req.nextUrl.searchParams.get("search") ?? undefined;
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const limit = 25;

  const { rows, total } = await listRegistrations({
    status,
    search,
    limit,
    offset: (page - 1) * limit,
  });

  return NextResponse.json({ rows, total, page, pageSize: limit });
}
