import { NextResponse } from "next/server";
import { getPublicKpis } from "@/lib/registrations";

export async function GET() {
  const kpis = await getPublicKpis();
  return NextResponse.json(kpis);
}
