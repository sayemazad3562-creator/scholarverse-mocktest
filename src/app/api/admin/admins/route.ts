import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/requireAdmin";
import { query, queryOne } from "@/lib/db";
import { z } from "zod";

const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function GET() {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;

  const rows = await query<{ id: number; name: string; email: string; created_at: string }>(
    `SELECT id, name, email, created_at FROM admins ORDER BY created_at ASC`
  );
  return NextResponse.json({ admins: rows });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = createAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 }
    );
  }

  const existing = await queryOne(`SELECT id FROM admins WHERE email = $1`, [
    parsed.data.email.toLowerCase(),
  ]);
  if (existing) {
    return NextResponse.json({ error: "An admin with this email already exists." }, { status: 409 });
  }

  const hash = await bcrypt.hash(parsed.data.password, 12);
  const row = await queryOne<{ id: number; name: string; email: string }>(
    `INSERT INTO admins (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email`,
    [parsed.data.name, parsed.data.email.toLowerCase(), hash]
  );

  return NextResponse.json({ ok: true, admin: row });
}
