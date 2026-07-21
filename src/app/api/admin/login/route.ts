import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { queryOne } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const admin = await queryOne<{ id: number; name: string; email: string; password_hash: string }>(
    `SELECT id, name, email, password_hash FROM admins WHERE email = $1`,
    [parsed.data.email.toLowerCase()]
  );

  // Constant-shape response to avoid leaking which emails exist
  const invalid = () =>
    NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });

  if (!admin) return invalid();

  const valid = await bcrypt.compare(parsed.data.password, admin.password_hash);
  if (!valid) return invalid();

  const token = await createSessionToken({
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  });
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, name: admin.name });
}
