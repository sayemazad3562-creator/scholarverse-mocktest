import { NextResponse } from "next/server";
import { getSettings, getTiers, tierForPosition } from "@/lib/settings";
import { queryOne } from "@/lib/db";

export async function GET() {
  const settings = await getSettings();
  const countRow = await queryOne<{ c: string }>(
    `SELECT COUNT(*) AS c FROM registrations WHERE status IN ('confirmed','pending')`
  );
  const takenSlots = parseInt(countRow?.c ?? "0", 10);
  const nextPosition = takenSlots + 1;
  const currentTier = tierForPosition(nextPosition, settings);
  const tiers = getTiers(settings);

  return NextResponse.json({
    tiers,
    currentTier,
    takenSlots,
    registrationOpen: settings.registration_open !== "false",
  });
}
