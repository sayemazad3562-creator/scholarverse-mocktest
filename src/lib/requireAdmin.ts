import { NextResponse } from "next/server";
import { getSession, AdminSession } from "./auth";

export async function requireAdmin(): Promise<
  { session: AdminSession } | { response: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return { response: NextResponse.json({ error: "Not authenticated." }, { status: 401 }) };
  }
  return { session };
}
