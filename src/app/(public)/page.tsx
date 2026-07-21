import Link from "next/link";
import { getSettings } from "@/lib/settings";
import Countdown from "@/components/Countdown";
import KpiStats from "@/components/KpiStats";
import PricingTiers from "@/components/PricingTiers";

export const dynamic = "force-dynamic";

export default async function Home() {
  const settings = await getSettings();
  const examName = settings.exam_name ?? "ScholarVerse Grand Scholarship Mock Test 2026";
  const examDate = settings.exam_date ?? "2026-10-03T09:00:00+06:00";
  const examVenue = settings.exam_venue ?? "Uttara, Dhaka";

  const dateLabel = new Date(examDate).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[var(--paper-line)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-soft)] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
              For Class VIII Scholarship Aspirants
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl">
              {examName}
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[var(--ink-soft)]">
              One of the largest scholarship mock tests in {examVenue} and
              surrounding areas — real exam pressure, real ranking, real
              preparation for the exams that matter.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-full bg-[var(--magenta)] px-7 py-3.5 text-base font-semibold text-white shadow-md transition hover:brightness-110"
              >
                Register your child →
              </Link>
              <Link
                href="/status"
                className="rounded-full border-2 border-[var(--ink)] px-7 py-3.5 text-base font-semibold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-white"
              >
                Check registration status
              </Link>
            </div>
            <p className="mt-4 text-sm text-[var(--ink-soft)]/70">
              📅 {dateLabel} &nbsp;·&nbsp; 📍 {examVenue}
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--paper-line)] bg-white p-8 shadow-sm md:items-start">
            <span className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-soft)]">
              Countdown to exam day
            </span>
            <Countdown examDate={examDate} />
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="md:col-span-1">
            <h2 className="font-display text-3xl font-bold text-[var(--ink)]">
              Why this mock test?
            </h2>
            <p className="mt-3 text-[var(--ink-soft)]">
              Raising Scholar Commandos — built by ScholarVerse to give
              scholarship aspirants a real, large-scale exam-hall experience
              before the day that counts.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3 md:col-span-2">
            {[
              {
                title: "Real exam simulation",
                desc: "Full-length paper, strict timing, and an actual exam hall environment — not a quiz.",
              },
              {
                title: "Detailed rank sheet",
                desc: "Every participant receives a merit position among thousands of peers, not just a score.",
              },
              {
                title: "Open to all schools",
                desc: "Students from any school or coaching center in Uttara and nearby areas can join.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-[var(--paper-line)] bg-white p-5">
                <div className="font-display text-lg font-semibold text-[var(--ink)]">
                  {f.title}
                </div>
                <p className="mt-1.5 text-sm text-[var(--ink-soft)]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section id="kpis" className="border-y border-[var(--paper-line)] bg-white/50 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold text-[var(--ink)]">
              Growing by the day
            </h2>
            <span className="hidden text-sm text-[var(--ink-soft)]/70 sm:block">
              Updates automatically as registrations are confirmed
            </span>
          </div>
          <KpiStats />
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-8">
          <h2 className="font-display text-3xl font-bold text-[var(--ink)]">
            Early registration, better price
          </h2>
          <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">
            Fees rise in tiers as seats fill up — the earlier a student
            registers, the less they pay. The tier below updates live as
            registrations are confirmed.
          </p>
        </div>
        <PricingTiers />
        <div className="mt-8 text-center">
          <Link
            href="/register"
            className="inline-block rounded-full bg-[var(--ink)] px-8 py-3.5 text-base font-semibold text-white transition hover:brightness-110"
          >
            Lock in your tier — Register now
          </Link>
        </div>
      </section>
    </main>
  );
}
