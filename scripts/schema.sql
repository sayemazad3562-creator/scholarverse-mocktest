-- ScholarVerse Mock Test — database schema
-- Run this once against your Postgres database (see scripts/migrate.ts)

CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Key/value settings so admins can edit exam name, date, bKash numbers,
-- and pricing tiers without a redeploy.
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Atomic counter for registration numbers. Single row, updated with
-- `UPDATE ... RETURNING` inside a transaction to avoid race conditions.
CREATE TABLE IF NOT EXISTS reg_counter (
  id INT PRIMARY KEY DEFAULT 1,
  next_value INT NOT NULL,
  CONSTRAINT single_row CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS registrations (
  id SERIAL PRIMARY KEY,
  reg_no INT UNIQUE,                     -- assigned only on confirmation
  status TEXT NOT NULL DEFAULT 'pending', -- pending | confirmed | rejected

  student_name TEXT NOT NULL,
  school TEXT NOT NULL,
  version TEXT NOT NULL,                  -- Bangla Medium | English Medium | English Version
  gender TEXT NOT NULL,                   -- Male | Female
  contact_whatsapp TEXT NOT NULL,
  father_name TEXT NOT NULL,
  mother_name TEXT NOT NULL,
  address TEXT NOT NULL,
  emergency_contact TEXT NOT NULL,

  tier_label TEXT NOT NULL,               -- e.g. "First 100"
  amount_bdt INT NOT NULL,
  transaction_id TEXT NOT NULL,
  payment_number_used TEXT,

  admin_note TEXT,
  confirmed_by INT REFERENCES admins(id),
  confirmed_at TIMESTAMPTZ,
  rejected_reason TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_created ON registrations(created_at);
CREATE INDEX IF NOT EXISTS idx_registrations_whatsapp ON registrations(contact_whatsapp);
CREATE INDEX IF NOT EXISTS idx_registrations_txn ON registrations(transaction_id);

-- Seed the counter (registration numbers start at 26080001) if empty.
INSERT INTO reg_counter (id, next_value)
VALUES (1, 26080001)
ON CONFLICT (id) DO NOTHING;

-- Default settings (safe to edit later from the admin panel).
INSERT INTO settings (key, value) VALUES
  ('exam_name', 'ScholarVerse Grand Scholarship Mock Test 2026'),
  ('exam_tagline', 'Raising Scholar Commandos'),
  ('exam_date', '2026-10-03T09:00:00+06:00'),
  ('exam_venue', 'Uttara, Dhaka'),
  ('bkash_number', '01700-000000'),
  ('bkash_type', 'Payment Number (Send Money not required — use Payment)'),
  ('tier1_limit', '100'),
  ('tier1_amount', '690'),
  ('tier2_limit', '1000'),
  ('tier2_amount', '1190'),
  ('tier3_amount', '1990'),
  ('registration_open', 'true')
ON CONFLICT (key) DO NOTHING;
