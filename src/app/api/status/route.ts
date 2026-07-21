import { NextRequest, NextResponse } from "next/server";
import { findByRegNoOrPhone } from "@/lib/registrations";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 3) {
    return NextResponse.json({ error: "Enter a registration number or WhatsApp number." }, { status: 400 });
  }
  const results = await findByRegNoOrPhone(q);
  const safe = results.map((r) => ({
    regNo: r.reg_no,
    studentName: r.student_name,
    school: r.school,
    status: r.status,
    tierLabel: r.tier_label,
    amount: r.amount_bdt,
    createdAt: r.created_at,
    confirmedAt: r.confirmed_at,
    rejectedReason: r.rejected_reason,
  }));
  return NextResponse.json({ results: safe });
}
