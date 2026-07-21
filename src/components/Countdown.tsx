"use client";

import { useEffect, useState } from "react";

function getParts(target: Date) {
  const now = new Date().getTime();
  const diff = Math.max(0, target.getTime() - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, done: diff <= 0 };
}

function Flap({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-lg bg-[var(--ink)] font-mono text-2xl font-bold text-[var(--paper)] shadow-md sm:h-20 sm:w-20 sm:text-3xl">
        <div className="absolute inset-x-0 top-1/2 h-px bg-black/30" />
        <span className="tabular">{String(value).padStart(2, "0")}</span>
      </div>
      <span className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-soft)]">
        {label}
      </span>
    </div>
  );
}

export default function Countdown({ examDate }: { examDate: string }) {
  const target = new Date(examDate);
  const [parts, setParts] = useState(() => getParts(target));

  useEffect(() => {
    const id = setInterval(() => setParts(getParts(target)), 1000);
    return () => clearInterval(id);
  }, [examDate]);

  if (parts.done) {
    return (
      <div className="rounded-xl bg-[var(--green-soft)] px-6 py-4 text-center font-display text-xl font-semibold text-[var(--green)]">
        The exam day has arrived. Best of luck, Scholar Commandos!
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 sm:gap-5">
      <Flap value={parts.days} label="Days" />
      <Flap value={parts.hours} label="Hours" />
      <Flap value={parts.minutes} label="Mins" />
      <Flap value={parts.seconds} label="Secs" />
    </div>
  );
}
