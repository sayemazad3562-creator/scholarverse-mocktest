import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { query } from "@/lib/db";

function csvEscape(val: any): string {
  if (val === null || val === undefined) return "";
  const s = String(val);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;

  const status = req.nextUrl.searchParams.get("status") ?? "confirmed";
  const whereClause = status === "all" ? "" : "WHERE status = $1";
  const params = status === "all" ? [] : [status];

  const rows = await query(
    `SELECT reg_no, status, student_name, school, version, gender, contact_whatsapp,
            father_name, mother_name, address, emergency_contact, tier_label, amount_bdt,
            transaction_id, created_at, confirmed_at
     FROM registrations ${whereClause}
     ORDER BY reg_no ASC NULLS LAST, created_at ASC`,
    params
  );

  const headers = [
    "Registration No", "Status", "Student Name", "School", "Version", "Gender",
    "WhatsApp Contact", "Father's Name", "Mother's Name", "Address", "Emergency Contact",
    "Tier", "Amount (BDT)", "Transaction ID", "Submitted At", "Confirmed At",
  ];

  const lines = [headers.join(",")];
  for (const r of rows as any[]) {
    lines.push(
      [
        r.reg_no, r.status, r.student_name, r.school, r.version, r.gender,
        r.contact_whatsapp, r.father_name, r.mother_name, r.address, r.emergency_contact,
        r.tier_label, r.amount_bdt, r.transaction_id, r.created_at, r.confirmed_at,
      ].map(csvEscape).join(",")
    );
  }

  const csv = lines.join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registrations-${status}-${Date.now()}.csv"`,
    },
  });
}
