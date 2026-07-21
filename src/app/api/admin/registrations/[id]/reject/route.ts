import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { rejectRegistration } from "@/lib/registrations";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;

  const { id } = await params;
  const regId = parseInt(id, 10);
  if (isNaN(regId)) {
    return NextResponse.json({ error: "Invalid registration id." }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const reason = typeof body.reason === "string" && body.reason.trim() ? body.reason.trim() : "Not specified";

  try {
    const updated = await rejectRegistration(regId, reason);
    return NextResponse.json({ ok: true, registration: updated });
  } catch (err: any) {
    console.error("Reject error:", err);
    return NextResponse.json({ error: err.message ?? "Failed to reject." }, { status: 500 });
  }
}
