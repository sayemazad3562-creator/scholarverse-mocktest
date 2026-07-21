import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { confirmRegistration } from "@/lib/registrations";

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

  try {
    const updated = await confirmRegistration(regId, guard.session.adminId);
    return NextResponse.json({ ok: true, registration: updated });
  } catch (err: any) {
    console.error("Confirm error:", err);
    return NextResponse.json({ error: err.message ?? "Failed to confirm." }, { status: 500 });
  }
}
