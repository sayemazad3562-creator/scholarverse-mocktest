"use client";

import { useEffect, useState } from "react";

interface SettingsState {
  exam_name: string;
  exam_tagline: string;
  exam_date: string;
  exam_venue: string;
  bkash_number: string;
  bkash_type: string;
  tier1_limit: string;
  tier1_amount: string;
  tier2_limit: string;
  tier2_amount: string;
  tier3_amount: string;
  registration_open: string;
  [key: string]: string;
}

interface Admin {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", password: "" });
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then(setSettings);
    loadAdmins();
  }, []);

  function loadAdmins() {
    fetch("/api/admin/admins", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAdmins(d.admins ?? []));
  }

  function update(key: keyof SettingsState, value: string) {
    setSettings((s) => (s ? { ...s, [key]: value } : s));
    setSaved(false);
  }

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    try {
      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    setAddingAdmin(true);
    setAdminError("");
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAdmin),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error ?? "Failed to add admin.");
        return;
      }
      setNewAdmin({ name: "", email: "", password: "" });
      loadAdmins();
    } finally {
      setAddingAdmin(false);
    }
  }

  if (!settings) {
    return <div className="text-sm text-[var(--ink-soft)]">Loading settings…</div>;
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Changes apply immediately across the public site — no redeploy needed.
        </p>
      </div>

      <Section title="Exam details">
        <Field label="Exam name">
          <input className="input" value={settings.exam_name} onChange={(e) => update("exam_name", e.target.value)} />
        </Field>
        <Field label="Tagline">
          <input className="input" value={settings.exam_tagline} onChange={(e) => update("exam_tagline", e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Exam date & time" hint="ISO format, e.g. 2026-10-03T09:00:00+06:00">
            <input className="input" value={settings.exam_date} onChange={(e) => update("exam_date", e.target.value)} />
          </Field>
          <Field label="Venue">
            <input className="input" value={settings.exam_venue} onChange={(e) => update("exam_venue", e.target.value)} />
          </Field>
        </div>
        <Field label="Registration status">
          <select
            className="input"
            value={settings.registration_open}
            onChange={(e) => update("registration_open", e.target.value)}
          >
            <option value="true">Open</option>
            <option value="false">Closed</option>
          </select>
        </Field>
      </Section>

      <Section title="Payment details">
        <Field label="bKash merchant number">
          <input className="input font-mono" value={settings.bkash_number} onChange={(e) => update("bkash_number", e.target.value)} />
        </Field>
        <Field label="Payment note shown to students">
          <input className="input" value={settings.bkash_type} onChange={(e) => update("bkash_type", e.target.value)} />
        </Field>
      </Section>

      <Section title="Pricing tiers">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tier 1 — up to how many registrations">
            <input className="input" type="number" value={settings.tier1_limit} onChange={(e) => update("tier1_limit", e.target.value)} />
          </Field>
          <Field label="Tier 1 — price (BDT)">
            <input className="input" type="number" value={settings.tier1_amount} onChange={(e) => update("tier1_amount", e.target.value)} />
          </Field>
          <Field label="Tier 2 — up to how many registrations">
            <input className="input" type="number" value={settings.tier2_limit} onChange={(e) => update("tier2_limit", e.target.value)} />
          </Field>
          <Field label="Tier 2 — price (BDT)">
            <input className="input" type="number" value={settings.tier2_amount} onChange={(e) => update("tier2_amount", e.target.value)} />
          </Field>
          <Field label="Tier 3 — price (BDT)" hint="Applies to all registrations beyond Tier 2">
            <input className="input" type="number" value={settings.tier3_amount} onChange={(e) => update("tier3_amount", e.target.value)} />
          </Field>
        </div>
      </Section>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-full bg-[var(--magenta)] px-6 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
        {saved && <span className="text-sm font-medium text-[var(--green)]">Saved ✓</span>}
      </div>

      <Section title="Admin accounts">
        <div className="space-y-2">
          {admins.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-lg border border-[var(--paper-line)] px-4 py-2.5 text-sm">
              <div>
                <div className="font-medium text-[var(--ink)]">{a.name}</div>
                <div className="text-[var(--ink-soft)]">{a.email}</div>
              </div>
              <span className="text-xs text-[var(--ink-soft)]/60">
                Added {new Date(a.created_at).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAdmin} className="mt-4 grid gap-3 rounded-lg border border-dashed border-[var(--paper-line)] p-4 sm:grid-cols-3">
          <input
            className="input"
            placeholder="Full name"
            value={newAdmin.name}
            onChange={(e) => setNewAdmin((s) => ({ ...s, name: e.target.value }))}
            required
          />
          <input
            className="input"
            placeholder="Email"
            type="email"
            value={newAdmin.email}
            onChange={(e) => setNewAdmin((s) => ({ ...s, email: e.target.value }))}
            required
          />
          <input
            className="input"
            placeholder="Temporary password"
            type="password"
            value={newAdmin.password}
            onChange={(e) => setNewAdmin((s) => ({ ...s, password: e.target.value }))}
            required
          />
          {adminError && (
            <div className="sm:col-span-3 text-sm font-medium text-red-600">{adminError}</div>
          )}
          <button
            type="submit"
            disabled={addingAdmin}
            className="sm:col-span-3 rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {addingAdmin ? "Adding…" : "Add admin"}
          </button>
        </form>
      </Section>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 2px solid var(--paper-line);
          border-radius: 0.5rem;
          padding: 0.55rem 0.8rem;
          background: white;
          font-size: 0.9rem;
          color: var(--ink);
        }
        .input:focus {
          outline: none;
          border-color: var(--magenta);
        }
      `}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--paper-line)] bg-white p-6">
      <h2 className="mb-4 font-display text-lg font-semibold text-[var(--ink)]">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[var(--ink-soft)]">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-[var(--ink-soft)]/60">{hint}</p>}
    </div>
  );
}
