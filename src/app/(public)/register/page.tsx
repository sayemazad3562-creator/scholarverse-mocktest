"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PricingData {
  tiers: { label: string; amount: number; upTo: number | null }[];
  currentTier: { label: string; amount: number; upTo: number | null };
  takenSlots: number;
  registrationOpen: boolean;
}

interface FormState {
  studentName: string;
  school: string;
  version: string;
  gender: string;
  contactWhatsapp: string;
  fatherName: string;
  motherName: string;
  address: string;
  emergencyContact: string;
  transactionId: string;
}

const initialForm: FormState = {
  studentName: "",
  school: "",
  version: "",
  gender: "",
  contactWhatsapp: "",
  fatherName: "",
  motherName: "",
  address: "",
  emergencyContact: "",
  transactionId: "",
};

export default function RegisterPage() {
  const [pricing, setPricing] = useState<PricingData | null>(null);
  const [payment, setPayment] = useState<{ bkash_number: string; bkash_type: string } | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<
    { ok: true; tierLabel: string; amount: number } | { ok: false; message: string } | null
  >(null);

  useEffect(() => {
    fetch("/api/pricing", { cache: "no-store" })
      .then((r) => r.json())
      .then(setPricing)
      .catch(() => {});
    fetch("/api/payment-info", { cache: "no-store" })
      .then((r) => r.json())
      .then(setPayment)
      .catch(() => {});
  }, []);

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    setErrors({});

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.issues?.fieldErrors) {
          const fieldErrors: Record<string, string> = {};
          for (const [k, v] of Object.entries(data.issues.fieldErrors)) {
            if (Array.isArray(v) && v.length) fieldErrors[k] = v[0] as string;
          }
          setErrors(fieldErrors);
        }
        setResult({ ok: false, message: data.error ?? "Something went wrong." });
        return;
      }

      setResult({ ok: true, tierLabel: data.tierLabel, amount: data.amount });
      setForm(initialForm);
      // Refresh pricing since a slot was just taken
      fetch("/api/pricing", { cache: "no-store" }).then((r) => r.json()).then(setPricing);
    } catch {
      setResult({ ok: false, message: "Network error. Please check your connection and try again." });
    } finally {
      setSubmitting(false);
    }
  }

  if (result?.ok) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16">
        <div className="stub-notch rounded-2xl border-2 border-[var(--green)] bg-[var(--green-soft)] px-8 py-10 text-center shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--green)] text-2xl text-white">
            ✓
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[var(--ink)]">
            Registration request received!
          </h1>
          <p className="mt-3 text-[var(--ink-soft)]">
            Your fee tier is <strong>{result.tierLabel}</strong> — amount due:{" "}
            <strong>৳{result.amount.toLocaleString()}</strong>.
          </p>
          <p className="mt-4 rounded-lg bg-white/70 px-4 py-3 text-sm text-[var(--ink-soft)]">
            An admin will verify your bKash transaction ID and confirm your seat.
            Once confirmed, you'll receive a permanent Registration Number.
            Use the <strong>Check Status</strong> page with your WhatsApp number
            to track this.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/status"
              className="rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold text-white hover:brightness-110"
            >
              Check my status
            </Link>
            <Link
              href="/"
              className="rounded-full border-2 border-[var(--ink)] px-6 py-3 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (pricing && !pricing.registrationOpen) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
          Registration is currently closed
        </h1>
        <p className="mt-3 text-[var(--ink-soft)]">
          Please check back soon, or contact us on WhatsApp for updates.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-display text-3xl font-bold text-[var(--ink)]">
        Register for the mock test
      </h1>
      <p className="mt-2 text-[var(--ink-soft)]">
        Fill in the student's details, complete the bKash payment below, and
        submit your Transaction ID. Registration is confirmed once an admin
        verifies your payment.
      </p>

      {/* Live price banner */}
      <div className="stub-notch mt-6 flex items-center justify-between rounded-xl border-2 border-[var(--magenta)] bg-[var(--magenta-soft)] px-6 py-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--magenta)]">
            Your fee tier right now
          </div>
          <div className="font-display text-lg font-bold text-[var(--ink)]">
            {pricing?.currentTier.label ?? "Loading…"}
          </div>
        </div>
        <div className="font-display text-3xl font-bold text-[var(--ink)]">
          ৳{pricing?.currentTier.amount?.toLocaleString() ?? "—"}
        </div>
      </div>

      {/* Payment instructions */}
      <PaymentInstructions payment={payment} />

      {result && !result.ok && (
        <div className="mt-6 rounded-lg border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {result.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <Section title="Student information">
          <Field label="Student's full name" error={errors.studentName}>
            <input
              className="input"
              value={form.studentName}
              onChange={(e) => update("studentName", e.target.value)}
              placeholder="e.g. Fatima Islam Rahman"
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="School / Institution" error={errors.school}>
              <input
                className="input"
                value={form.school}
                onChange={(e) => update("school", e.target.value)}
                placeholder="e.g. Uttara High School"
              />
            </Field>
            <Field label="Version" error={errors.version}>
              <select
                className="input"
                value={form.version}
                onChange={(e) => update("version", e.target.value)}
              >
                <option value="">Select version</option>
                <option>Bangla Version</option>
                <option>English Version</option>
                <option>English Medium</option>
              </select>
            </Field>
          </div>
          <Field label="Gender" error={errors.gender}>
            <div className="flex gap-4">
              {["Male", "Female"].map((g) => (
                <label
                  key={g}
                  className={`flex flex-1 cursor-pointer items-center justify-center rounded-lg border-2 py-2.5 text-sm font-medium transition ${
                    form.gender === g
                      ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                      : "border-[var(--paper-line)] bg-white text-[var(--ink-soft)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={form.gender === g}
                    onChange={(e) => update("gender", e.target.value)}
                    className="sr-only"
                  />
                  {g}
                </label>
              ))}
            </div>
          </Field>
        </Section>

        <Section title="Contact & guardian information">
          <Field label="WhatsApp contact number" error={errors.contactWhatsapp} hint="e.g. 017XXXXXXXX — used to check your status later">
            <input
              className="input"
              value={form.contactWhatsapp}
              onChange={(e) => update("contactWhatsapp", e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Father's name" error={errors.fatherName}>
              <input
                className="input"
                value={form.fatherName}
                onChange={(e) => update("fatherName", e.target.value)}
              />
            </Field>
            <Field label="Mother's name" error={errors.motherName}>
              <input
                className="input"
                value={form.motherName}
                onChange={(e) => update("motherName", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Present address" error={errors.address}>
            <textarea
              className="input min-h-[80px]"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="House, Road, Sector, Area, Dhaka"
            />
          </Field>
          <Field label="Emergency contact number" error={errors.emergencyContact} hint="A different number from someone we can reach on exam day">
            <input
              className="input"
              value={form.emergencyContact}
              onChange={(e) => update("emergencyContact", e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </Field>
        </Section>

        <Section title="Payment confirmation">
          <Field
            label="bKash Transaction ID"
            error={errors.transactionId}
            hint="Found in the payment confirmation SMS from bKash"
          >
            <input
              className="input font-mono uppercase tracking-wide"
              value={form.transactionId}
              onChange={(e) => update("transactionId", e.target.value.toUpperCase())}
              placeholder="e.g. 9F7K3D8L2A"
            />
          </Field>
        </Section>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[var(--magenta)] py-4 text-base font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit registration"}
        </button>
        <p className="text-center text-xs text-[var(--ink-soft)]/70">
          Your registration stays pending until an admin verifies your
          transaction ID. This usually takes a few hours.
        </p>
      </form>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 2px solid var(--paper-line);
          border-radius: 0.6rem;
          padding: 0.7rem 0.9rem;
          background: white;
          font-size: 0.95rem;
          color: var(--ink);
          transition: border-color 0.15s;
        }
        .input:focus {
          outline: none;
          border-color: var(--magenta);
        }
      `}</style>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--paper-line)] bg-white p-6">
      <h2 className="mb-4 font-display text-lg font-semibold text-[var(--ink)]">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[var(--ink-soft)]">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-[var(--ink-soft)]/60">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

function PaymentInstructions({
  payment,
}: {
  payment: { bkash_number: string; bkash_type: string } | null;
}) {
  return (
    <div className="mt-6 rounded-xl border border-[var(--paper-line)] bg-white p-6">
      <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
        How to pay
      </h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--ink-soft)]">
        <li>Open your bKash app and select <strong>Payment</strong>.</li>
        <li>
          Enter the merchant number:{" "}
          <span className="font-mono font-semibold text-[var(--ink)]">
            {payment?.bkash_number ?? "Loading…"}
          </span>
        </li>
        <li>Enter the exact amount shown in the tier box above.</li>
        <li>Complete the payment and copy the Transaction ID from the confirmation SMS.</li>
        <li>Fill in the form below and paste the Transaction ID.</li>
      </ol>
      {payment?.bkash_type && (
        <p className="mt-3 text-xs text-[var(--ink-soft)]/70">{payment.bkash_type}</p>
      )}
    </div>
  );
}
