"use client";

import { useEffect, useState } from "react";

interface Kpis {
  totalConfirmed: number;
  totalPending: number;
  male: number;
  female: number;
  schools: number;
  totalRevenue: number;
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 700;
    const startTime = performance.now();
    let raf: number;
    function tick(now: number) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className="tabular">{display.toLocaleString()}</span>;
}

function StatStub({
  value,
  label,
  accent = "ink",
}: {
  value: number;
  label: string;
  accent?: "ink" | "green" | "magenta" | "gold";
}) {
  const accentColor = {
    ink: "var(--ink)",
    green: "var(--green)",
    magenta: "var(--magenta)",
    gold: "var(--gold)",
  }[accent];

  return (
    <div className="stub-notch flex items-center gap-4 rounded-xl border border-[var(--paper-line)] bg-white px-6 py-5 shadow-sm">
      <div
        className="font-display text-4xl font-bold tabular sm:text-5xl"
        style={{ color: accentColor }}
      >
        <AnimatedNumber value={value} />
      </div>
      <div className="stub-perforation h-12" />
      <div className="text-sm font-medium leading-snug text-[var(--ink-soft)]">
        {label}
      </div>
    </div>
  );
}

export default function KpiStats() {
  const [kpis, setKpis] = useState<Kpis | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchKpis() {
      try {
        const res = await fetch("/api/kpis", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active) setKpis(data);
      } catch {
        // silent — non-critical live counter
      }
    }
    fetchKpis();
    const id = setInterval(fetchKpis, 15000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const k = kpis ?? {
    totalConfirmed: 0,
    totalPending: 0,
    male: 0,
    female: 0,
    schools: 0,
    totalRevenue: 0,
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatStub value={k.totalConfirmed} label="Confirmed registrations" accent="magenta" />
      <StatStub value={k.male} label="Male students registered" accent="ink" />
      <StatStub value={k.female} label="Female students registered" accent="gold" />
      <StatStub value={k.schools} label="Participating schools & institutions" accent="green" />
    </div>
  );
}
