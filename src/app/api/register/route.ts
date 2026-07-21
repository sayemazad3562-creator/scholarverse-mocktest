import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validation";
import { createRegistration } from "@/lib/registrations";
import { getSettings } from "@/lib/settings";

export async function POST(req: NextRequest) {
  try {
    const settings = await getSettings();
    if (settings.registration_open === "false") {
      return NextResponse.json(
        { error: "Registration is currently closed." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = registrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the form for errors.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const reg = await createRegistration(parsed.data);

    return NextResponse.json({
      ok: true,
      id: reg.id,
      tierLabel: reg.tier_label,
      amount: reg.amount_bdt,
      status: reg.status,
    });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again in a moment." },
      { status: 500 }
    );
  }
}
