"use client";

import React, { useEffect, useState, useCallback } from "react";

interface Registration {
  id: number;
  reg_no: number | null;
  status: "pending" | "confirmed" | "rejected";
  student_name: string;
  school: string;
  version: string;
  gender: string;
  contact_whatsapp: string;
  father_name: string;
  mother_name: string;
  address: string;
  emergency_contact: string;
  tier_label: string;
  amount_bdt: number;
  transaction_id: string;
  admin_note: string | null;
  rejected_reason: string | null;
  created_at: string;
  confirmed_at: string | null;
}

interface Kpis {
  totalConfirmed: number;
  totalPending: number;
  male: number;
  female: number;
  schools: number;
  totalRevenue: number;
}

const TABS: { key: string; label: string }[] = [
  { key: "pending", label: "Pending review" },
  { key: "confirmed", label: "Confirmed" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Registration[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [rejectTarget, setRejectTarget] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: tab, page: String(page) });
      if (search.trim()) params.set("search", search.trim());
      const res = await fetch(`/api/admin/registrations?${params}`, { cache: "no-store" });
      const data = await res.json();
      setRows(data.rows ?? []);
      setTotal(data.total ?? 0);
    } finally {
      setLoading(false);
    }
  }, [tab, page, search]);

  const loadKpis = useCallback(async () => {
    const res = await fetch("/api/kpis", { cache: "no-store" });
    const data = await res.json();
    setKpis(data);
  }, []);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  useEffect(() => {
    loadKpis();
  }, [loadKpis]);

  useEffect(() => {
    setPage(1);
  }, [tab, search]);

  async function handleConfirm(id: number) {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/registrations/${id}/confirm`, { method: "POST" });
      if (res.ok) {
        await loadRows();
        await loadKpis();
      }
    } finally {
      setActionLoading(null);
    }
  }

  async function submitReject(id: number) {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/registrations/${id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: rejectReason || "Not specified" }),
      });
      if (res.ok) {
        setRejectTarget(null);
        setRejectReason("");
        await loadRows();
        await loadKpis();
      }
    } finally {
      setActionLoading(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / 25));

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
        Registrations
      </h1>

      {/* KPI strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MiniStat label="Confirmed" value={kpis?.totalConfirmed} accent="var(--green)" />
        <MiniStat label="Pending" value={kpis?.totalPending} accent="var(--gold)" />
        <MiniStat label="Male" value={kpis?.male} accent="var(--ink)" />
        <MiniStat label="Female" value={kpis?.female} accent="var(--magenta)" />
        <MiniStat label="Schools" value={kpis?.schools} accent="var(--green)" />
        <MiniStat
          label="Revenue (৳)"
          value={kpis?.totalRevenue}
          accent="var(--gold)"
          format={(v) => v.toLocaleString()}
        />
      </div>

      {/* Tabs + search + export */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-full bg-white p-1 shadow-sm">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                tab === t.key
                  ? "bg-[var(--ink)] text-white"
                  : "text-[var(--ink-soft)] hover:bg-[var(--paper)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, school, phone, txn ID, reg no…"
            className="w-64 rounded-lg border-2 border-[var(--paper-line)] bg-white px-3.5 py-2 text-sm focus:border-[var(--magenta)] focus:outline-none"
          />
          <a
            href={`/api/admin/export?status=${tab === "all" ? "all" : tab}`}
            className="whitespace-nowrap rounded-lg border-2 border-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
          >
            Export CSV
          </a>
        </div>
      </div>

      {/* Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-[var(--paper-line)] bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-[var(--ink-soft)]">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[var(--ink-soft)]">
            No registrations found for this view.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--paper-line)] bg-[var(--paper)]/60 text-left text-xs uppercase tracking-wide text-[var(--ink-soft)]/70">
                <th className="px-4 py-3">Reg No.</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">School</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Tier / Amount</th>
                <th className="px-4 py-3">Txn ID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <React.Fragment key={r.id}>
                  <tr
                    className="cursor-pointer border-b border-[var(--paper-line)] last:border-0 hover:bg-[var(--paper)]/40"
                    onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--ink)]">
                      {r.reg_no ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--ink)]">{r.student_name}</td>
                    <td className="max-w-[160px] truncate px-4 py-3 text-[var(--ink-soft)]">{r.school}</td>
                    <td className="px-4 py-3 font-mono text-[var(--ink-soft)]">{r.contact_whatsapp}</td>
                    <td className="px-4 py-3 text-[var(--ink-soft)]">
                      {r.tier_label} · ৳{r.amount_bdt}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--ink-soft)]">{r.transaction_id}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      {r.status === "pending" && (
                        <div className="flex justify-end gap-2">
                          <button
                            disabled={actionLoading === r.id}
                            onClick={() => handleConfirm(r.id)}
                            className="rounded-full bg-[var(--green)] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            {actionLoading === r.id ? "…" : "Confirm"}
                          </button>
                          <button
                            disabled={actionLoading === r.id}
                            onClick={() => setRejectTarget(r.id)}
                            className="rounded-full border-2 border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                  {expanded === r.id && (
                    <tr className="border-b border-[var(--paper-line)] bg-[var(--paper)]/30">
                      <td colSpan={8} className="px-4 py-4">
                        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                          <DetailField label="Version" value={r.version} />
                          <DetailField label="Gender" value={r.gender} />
                          <DetailField label="Father's name" value={r.father_name} />
                          <DetailField label="Mother's name" value={r.mother_name} />
                          <DetailField label="Emergency contact" value={r.emergency_contact} />
                          <DetailField label="Submitted" value={new Date(r.created_at).toLocaleString()} />
                          {r.confirmed_at && (
                            <DetailField label="Confirmed at" value={new Date(r.confirmed_at).toLocaleString()} />
                          )}
                          {r.rejected_reason && (
                            <DetailField label="Rejection reason" value={r.rejected_reason} />
                          )}
                          <div className="col-span-2 sm:col-span-4">
                            <div className="text-xs uppercase tracking-wide text-[var(--ink-soft)]/60">
                              Address
                            </div>
                            <div className="text-[var(--ink)]">{r.address}</div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-[var(--paper-line)] bg-white px-3 py-1.5 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-[var(--ink-soft)]">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-[var(--paper-line)] bg-white px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Reject modal */}
      {rejectTarget !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
              Reject this registration?
            </h3>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Give a short reason — the student will see this when they check
              their status.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="mt-3 w-full rounded-lg border-2 border-[var(--paper-line)] px-3 py-2 text-sm focus:border-[var(--magenta)] focus:outline-none"
              placeholder="e.g. Transaction ID could not be verified"
              rows={3}
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason("");
                }}
                className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-soft)] hover:bg-[var(--paper)]"
              >
                Cancel
              </button>
              <button
                onClick={() => submitReject(rejectTarget)}
                disabled={actionLoading === rejectTarget}
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
              >
                Reject registration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({
  label,
  value,
  accent,
  format,
}: {
  label: string;
  value?: number;
  accent: string;
  format?: (v: number) => string;
}) {
  return (
    <div className="rounded-xl border border-[var(--paper-line)] bg-white px-4 py-3">
      <div className="text-xs font-medium uppercase tracking-wide text-[var(--ink-soft)]/70">
        {label}
      </div>
      <div className="mt-1 font-display text-xl font-bold tabular" style={{ color: accent }}>
        {value === undefined ? "—" : format ? format(value) : value}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    confirmed: "bg-[var(--green-soft)] text-[var(--green)]",
    pending: "bg-[var(--gold-soft)] text-[var(--gold)]",
    rejected: "bg-red-50 text-red-600",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      {status[0].toUpperCase() + status.slice(1)}
    </span>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-[var(--ink-soft)]/60">{label}</div>
      <div className="text-[var(--ink)]">{value}</div>
    </div>
  );
}
