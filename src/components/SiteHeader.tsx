import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--paper-line)] bg-[var(--paper)]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] font-display text-sm font-bold text-[var(--paper)]">
            SV
          </span>
          <span className="font-display text-lg font-semibold leading-none tracking-tight">
            ScholarVerse Mock Test
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          <Link href="/#about" className="hover:text-[var(--magenta)]">About</Link>
          <Link href="/#pricing" className="hover:text-[var(--magenta)]">Fees</Link>
          <Link href="/#kpis" className="hover:text-[var(--magenta)]">Live stats</Link>
          <Link href="/status" className="hover:text-[var(--magenta)]">Check status</Link>
        </nav>
        <Link
          href="/register"
          className="rounded-full bg-[var(--magenta)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          Register now
        </Link>
      </div>
    </header>
  );
}
