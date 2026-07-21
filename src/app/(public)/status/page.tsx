"use client";

import { useState } from "react";

interface StatusResult {
  regNo: number | null;
  studentName: string;
  school: string;
  status: "pending" | "confirmed" | "rejected";
  tierLabel: string;
  amount: number;
  createdAt: string;
  confirmedAt: string | null;
  rejectedReason: string | null;
}

const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
  confirmed: { bg: "var(--green-soft)", text: "var(--green)", label: "Confirmed ✓" },
  pending: { bg: "var(--gold-soft)", text: "var(--gold)", label: "Pending review" },
  rejected: { bg: "#FDECEC", text: "#C0392B", label: "Not confirmed" },
};

export default function StatusPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<StatusResult[] | null>(null);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const res = await fetch(`/api/status?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setResults(data.results);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="font-display text-3xl font-bold text-[var(--ink)]">
        Check registration status
      </h1>
      <p className="mt-2 text-[var(--ink-soft)]">
        Enter your Registration Number (once confirmed) or the WhatsApp
        number used during registration.
      </p>

      <form onSubmit={handleSearch} className="mt-6 flex gap-3">
        <input
          className="flex-1 rounded-lg border-2 border-[var(--paper-line)] bg-white px-4 py-3 text-sm focus:border-[var(--magenta)] focus:outline-none"
          placeholder="e.g. 26080015 or 01XXXXXXXXX"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading || query.trim().length < 3}
          className="rounded-lg bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && (
        <div className="mt-5 rounded-lg border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {results && results.length === 0 && (
        <div className="mt-6 rounded-lg border border-[var(--paper-line)] bg-white px-4 py-6 text-center text-sm text-[var(--ink-soft)]">
          No registration found for that number. Double-check what you entered,
          or contact us on WhatsApp if you believe this is an error.
        </div>
      )}

      {results && results.length > 0 && (
        <div className="mt-6 space-y-4">
          {results.map((r, i) => {
            const style = statusStyles[r.status];
            return (
              <div
                key={i}
                className="stub-notch rounded-xl border border-[var(--paper-line)] bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-display text-lg font-semibold text-[var(--ink)]">
                      {r.studentName}
                    </div>
                    <div className="text-sm text-[var(--ink-soft)]">{r.school}</div>
                  </div>
                  <span
                    className="whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold"
                    style={{ background: style.bg, color: style.text }}
                  >
                    {style.label}
                  </span>
                </div>

                <div className="stub-perforation mt-4 mb-4 w-full h-px" style={{ background: "var(--paper-line)" }} />

                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-[var(--ink-soft)]/60">
                      Registration No.
                    </div>
                    <div className="font-mono font-semibold text-[var(--ink)]">
                      {r.regNo ?? "Not yet assigned"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wide text-[var(--ink-soft)]/60">
                      Fee tier
                    </div>
                    <div className="font-semibold text-[var(--ink)]">{r.tierLabel}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wide text-[var(--ink-soft)]/60">
                      Amount
                    </div>
                    <div className="font-semibold text-[var(--ink)]">
                      ৳{r.amount.toLocaleString()}
                    </div>
                  </div>
                </div>

                {r.status === "rejected" && r.rejectedReason && (
                  <div className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">
                    <strong>Reason:</strong> {r.rejectedReason}
                  </div>
                )}
                {r.status === "pending" && (
                  <div className="mt-4 rounded-lg bg-[var(--gold-soft)] px-4 py-2.5 text-sm text-[var(--ink-soft)]">
                    We're verifying your payment. This usually takes a few hours.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
