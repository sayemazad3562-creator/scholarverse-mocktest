import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({
    bkash_number: settings.bkash_number ?? "01700-000000",
    bkash_type: settings.bkash_type ?? "",
  });
}
