"use client";

import { useEffect, useState } from "react";

interface Tier {
  label: string;
  amount: number;
  upTo: number | null;
}
interface PricingData {
  tiers: Tier[];
  currentTier: Tier;
  takenSlots: number;
  registrationOpen: boolean;
}

export default function PricingTiers() {
  const [data, setData] = useState<PricingData | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/pricing", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => active && setData(d))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
      {(data?.tiers ?? [
        { label: "First 100", amount: 690, upTo: 100 },
        { label: "101 – 1000", amount: 1190, upTo: 1000 },
        { label: "1001+", amount: 1990, upTo: null },
      ]).map((tier) => {
        const isCurrent = data?.currentTier.label === tier.label;
        return (
          <div
            key={tier.label}
            className={`relative rounded-2xl border-2 px-6 py-7 transition ${
              isCurrent
                ? "border-[var(--magenta)] bg-[var(--magenta-soft)] shadow-md"
                : "border-[var(--paper-line)] bg-white"
            }`}
          >
            {isCurrent && (
              <span className="absolute -top-3 left-6 rounded-full bg-[var(--magenta)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                Current tier
              </span>
            )}
            <div className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-soft)]">
              {tier.label} registrations
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-[var(--ink)]">
              ৳{tier.amount.toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-[var(--ink-soft)]/70">per student</div>
          </div>
        );
      })}
    </div>
  );
}
